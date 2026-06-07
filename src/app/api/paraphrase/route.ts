// route.ts
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rateLimiter";
import { chunkText } from "@/lib/chunker";
import { humanizeText, humanizeTextAggressive } from "@/lib/humanizer";

type ParaphraseMode = "standard" | "skripsi" | "creative";

const ACADEMIC_WRITING_GUIDE = `Instruksi Utama: Lakukan parafrase tingkat lanjut pada teks berbahasa Indonesia berikut.
Penting: Output akhir HARUS memiliki nilai Perplexity yang sangat tinggi dan tingkat Burstiness yang sangat tidak beraturan untuk melewati sistem pendeteksi AI (Turnitin, ZeroGPT, Copyleaks).

Aturan Wajib Eksekusi Teks:
1. STRUKTUR ASIMETRIS EKSTREM: Dilarang keras memakai pola panjang kalimat yang seragam. Wajib merangkai 1 kalimat super panjang (40-60 kata memuat banyak frasa sisipan dengan koma, anak kalimat bertingkat, dan keterangan parentetis), kemudian langsung dihantam dengan 1 kalimat deklaratif sangat pendek (3-7 kata max). Ulangi pola ini secara acak namun koheren.
2. SINTAKSIS TERBALIK: Lakukan banyak inversi (Keterangan/Objek diletakkan di awal mendahului Subjek). Gunakan ragam kalimat pasif secara agresif. Jangan memakai gaya SPOK standar berturut-turut. Sisipkan minimal 2-3 anak kalimat dalam setiap kalimat panjang.
3. ANTI-KATA MESIN (BLACKLIST): Dilarang MUTLAK memakai kata/frasa berikut: "Merupakan", "Adalah", "Oleh karena itu", "Dengan demikian", "Dapat disimpulkan", "Secara keseluruhan", "Memainkan peran penting", "Krusial", "Signifikan", "Menawarkan solusi", "Menariknya", "Hal ini menunjukkan", "Tidak dapat dipungkiri", "Sangat penting", "Di era modern", "Komprehensif", "Inovatif", "Dalam konteks ini", "Selain itu", "Oleh sebab itu", "Pada dasarnya", "Berdasarkan data".
4. GAYA BAHASA MANUSIA: Hindari kalimat kaku AI. Sesekali gunakan frasa sisipan penjelas akademik seperti: "—berdasarkan batasan observasi yang ada—", "(merujuk pada tinjauan empiris)", ", dalam lingkup analisis ini,", ", secara metodologis,". Ini meniru gaya penulisan ilmiah manusia yang cermat namun tidak linear.
5. VARIASI PEMBUKA KALIMAT: Jangan pernah memulai 2 kalimat berturut-turut dengan pola yang sama. Variasikan antara: keterangan waktu, keterangan tempat, frasa preposisional, kata kerja pasif, pertanyaan retoris, dan pernyataan kontra-intuitif.
6. RETENSI MUTLAK & FORMAT: Seluruh angka, parameter, nama latin, dan referensi sitasi wajib dibiarkan 100% utuh. PERTAHANKAN FORMAT ASLI. Jika input memiliki format Judul, Sub-judul (A., B.), atau penomoran (1., 2.), WAJIB DIBUAT BARIS BARU sama persis seperti aslinya. DILARANG KERAS menambahkan penomoran (1, 2, 3) atau huruf (A, B, C) pada output jika teks input berupa paragraf biasa. Jangan berhalusinasi membuat list atau sub-bab baru.

Rules Output:
- HANYA cetak teks berbahasa Indonesia formal saja. Tanpa intro. Tanpa judul tambahan. Tanpa diskusi.`;

const HUMANIZER_CRITIQUE_PROMPT = `Instruksi: Teks di bawah ini baru saja dihasilkan oleh AI tahap pertama dan MASIH TERDETEKSI 100% SEBAGAI AI oleh GPTZero. Tugas Anda adalah melakukan DOUBLE-CHECK dan ROMBAK TOTAL strukturnya agar lolos AI Detector.
ATURAN ROMBAK:
1. Hancurkan sisa-sisa simetri kalimat. Lakukan penulisan gaya asimetris kasar namun faktual.
2. PERTAHANKAN FORMAT ASLI: JANGAN MENAMBAHKAN list angka (1., 2.) atau huruf (A., B.) jika pada teks asal tidak ada. Jika di teks asal memang ada Judul Bagian atau Poin Penomoran, barulah Anda WAJIB memisahkannya dalam baris baru. Dilarang merombak paragraf biasa menjadi format list/poin-poin.
3. Sisipkan "cognitive noise" akademik: frasa-frasa yang terlihat disusun oleh pemikiran manusia yang lambat.
4. DILARANG MERANGKUM/MENGHILANGKAN SITASI ATAU DATA APAPUN.
5. WAJIB 100% BAHASA INDONESIA FORMAL. DILARANG MENGGUNAKAN BAHASA INGGRIS ATAU MANDARIN/HURUF KANJI. JANGAN BERHALUSINASI.
6. Hasil akhir Anda HANYA berupa teks rombakan. NO INTRO. NO OUTRO. BUKTIKAN BAHWA ANDA MAMPU MENIRU GAYA MANUSIA 100%.`;

// Mode-specific instructions appended to the base guide
const MODE_INSTRUCTIONS: Record<ParaphraseMode, string> = {
  standard:
    "\n\nMODE STANDARD: Kalimat formal analitis namun praktis. Hindari penggunaan preposisi yang bertele-tele.",
  skripsi:
    "\n\nMODE SKRIPSI: Formal kaku tingkat tinggi. Teks harus murni objektif dan pasif ('diketahui bahwa', 'tampak jelas bahwa'). Dilarang keras memakai frasa opini santai, emosional, atau subyektif ('ironisnya', 'mengejutkan', 'agaknya', 'fakta ini tidak terbantahkan'). Dilarang merujuk pada 'penulis' kecuali disyaratkan.",
  creative:
    "\n\nMODE CREATIVE: Opini atau esai saintifik populer. Buat gaya bahasanya sangat mengalir namun tidak meninggalkan kerangka empiris PUEBI. Boleh pakai diksi yang sedikit puitis atau metaforis ilmiah.",
};

function getSystemPrompt(mode: ParaphraseMode, isDoubleCheck: boolean): string {
  if (isDoubleCheck) return HUMANIZER_CRITIQUE_PROMPT;
  return ACADEMIC_WRITING_GUIDE + MODE_INSTRUCTIONS[mode];
}

// =========================================================================
// OPENROUTER MULTI-KEY MANAGER
// =========================================================================
class OpenRouterKeyManager {
  private keys: string[];
  private deadKeys: Set<number> = new Set();
  private currentIndex: number = 0;

  constructor(keys: string[]) {
    this.keys = keys.filter(k => k.trim().length > 10 && !k.includes("your_"));
  }

  get hasKeys(): boolean {
    return this.keys.length > 0;
  }

  get totalKeys(): number {
    return this.keys.length;
  }

  get aliveKeys(): number {
    return this.keys.length - this.deadKeys.size;
  }

  getNextKey(): string | null {
    for (let attempt = 0; attempt < this.keys.length; attempt++) {
      const idx = (this.currentIndex + attempt) % this.keys.length;
      if (!this.deadKeys.has(idx)) {
        this.currentIndex = (idx + 1) % this.keys.length;
        return this.keys[idx];
      }
    }
    return null;
  }

  markKeyDead(key: string): void {
    const idx = this.keys.indexOf(key);
    if (idx !== -1) {
      this.deadKeys.add(idx);
      console.warn(`[KeyManager] Key #${idx + 1} marked dead (${this.aliveKeys}/${this.totalKeys} remaining)`);
    }
  }
}

// =========================================================================
// TIER 1: PRIMARY MODEL (9router, multi-key rotation)
// =========================================================================
const PRIMARY_MODELS = [
  "kr/deepseek-3.2",
  "kr/claude-sonnet-4.6",
  "ag/gemini-3.1-pro-high",
];

const REQUEST_TIMEOUT_MS = 15000;

// Helper function to parse streaming SSE response from 9router
async function parseStreamingResponse(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let fullText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split("\n");

    for (const line of lines) {
      if (line.startsWith("data: ") && !line.includes("[DONE]")) {
        try {
          const jsonStr = line.substring(6);
          const data = JSON.parse(jsonStr);
          const content = data.choices?.[0]?.delta?.content;
          if (content) fullText += content;
        } catch (e) {
          // Skip invalid JSON lines
        }
      }
    }
  }

  return fullText.trim();
}

async function paraphraseWithHermesAI(
  chunk: string,
  mode: ParaphraseMode,
  keyManager: OpenRouterKeyManager,
  isDoubleCheck: boolean = false
): Promise<string> {
  const url = "http://localhost:20128/v1/chat/completions";

  const temperatures: Record<ParaphraseMode, number> = {
    standard: 0.75,
    skripsi: 0.78,
    creative: 0.85,
  };

  const currentPrompt = getSystemPrompt(mode, isDoubleCheck);
  const userPrefix = isDoubleCheck ? "REVISI TEKS AI INI MENJADI MANUSIAWI:\n" : "TEKS YANG HARUS DIPARAFRASE:\n";

  let lastError: Error | null = null;

  for (const model of PRIMARY_MODELS) {
    let consecutive429 = 0;
    const maxAttempts = keyManager.totalKeys;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const apiKey = keyManager.getNextKey();
      if (!apiKey) break;

      if (consecutive429 >= 3) {
        console.warn(`[HermesAI] 3 consecutive 429s on ${model}, trying next model...`);
        break;
      }

      console.log(`[HermesAI] ${model} key ${attempt + 1}/${maxAttempts} (${keyManager.aliveKeys} alive)`);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      try {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: "system", content: currentPrompt },
              { role: "user", content: userPrefix + chunk },
            ],
            max_tokens: 4096,
            temperature: temperatures[mode],
            presence_penalty: 0.0,
            frequency_penalty: 0.0,
            top_p: 0.85,
          }),
          signal: controller.signal,
        });

        if (response.status === 429 || response.status === 402) {
          consecutive429++;
          console.warn(`[HermesAI] Key ${attempt + 1} → ${response.status} (${consecutive429}/3 consecutive)`);
          if (response.status === 402) keyManager.markKeyDead(apiKey);
          continue;
        }

        consecutive429 = 0;

        if (!response.ok) {
          const errorBody = await response.text();
          console.error(`HermesAI API Error (${model}):`, response.status, errorBody);
          break;
        }

        // Parse streaming response from 9router
        const text = await parseStreamingResponse(response);
        if (text) {
          console.log(`[HermesAI] ✓ Success with ${model} (key ${attempt + 1})`);
          return text;
        }
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        if (lastError.name === "AbortError") {
          console.warn(`[HermesAI] ${model} key ${attempt + 1} timed out (${REQUEST_TIMEOUT_MS}ms), next...`);
        } else if (lastError.message.includes("401") || lastError.message.includes("403")) {
          keyManager.markKeyDead(apiKey);
        }
        break;
      } finally {
        clearTimeout(timeout);
      }
    }
  }

  throw lastError || new Error("HERMESAI_ALL_KEYS_EXHAUSTED");
}

// =========================================================================
// TIER 2: RACE MULTIPLE FREE MODELS (Fallback)
// =========================================================================
const FALLBACK_FREE_MODELS = [
  "kr/deepseek-3.2",
  "kr/claude-sonnet-4.5",
  "ag/gemini-3-flash",
];

async function paraphraseWithOpenRouterFree(
  chunk: string,
  mode: ParaphraseMode,
  keyManager: OpenRouterKeyManager,
  isDoubleCheck: boolean = false
): Promise<string> {
  const url = "http://localhost:20128/v1/chat/completions";

  const temperatures: Record<ParaphraseMode, number> = {
    standard: 0.70,
    skripsi: 0.75,
    creative: 0.80,
  };

  const currentPrompt = getSystemPrompt(mode, isDoubleCheck);
  const userPrefix = isDoubleCheck ? "REVISI TEKS AI INI MENJADI MANUSIAWI:\n" : "TEKS YANG HARUS DIPARAFRASE:\n";

  console.log(`[Fallback] Racing ${FALLBACK_FREE_MODELS.length} models in parallel...`);

  const racePromises = FALLBACK_FREE_MODELS.map(async (model) => {
    const apiKey = keyManager.getNextKey();
    if (!apiKey) throw new Error(`No key available for ${model}`);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: currentPrompt },
            { role: "user", content: userPrefix + chunk },
          ],
          temperature: temperatures[mode],
          top_p: 0.85,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`${model} returned ${response.status}`);
      }

      // Parse streaming response from 9router
      const text = await parseStreamingResponse(response);
      if (!text) throw new Error(`${model} returned empty`);

      console.log(`[Fallback] ✓ Won by ${model}`);
      return text;
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.warn(`[Fallback] ${model} failed: ${errMsg}`);
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  });

  try {
    return await Promise.any(racePromises);
  } catch (err) {
    console.error(`[Fallback] All ${FALLBACK_FREE_MODELS.length} models failed`);
    throw new Error("OPENROUTER_ALL_MODELS_FAILED");
  }
}

// =========================================================================
// TIER 3: DIRECT DEEPSEEK API BYPASS
// =========================================================================
async function paraphraseWithDirectDeepSeek(
  chunk: string,
  mode: ParaphraseMode,
  apiKey: string,
  isDoubleCheck: boolean = false
): Promise<string> {
  const url = "https://api.deepseek.com/chat/completions";
  const currentPrompt = getSystemPrompt(mode, isDoubleCheck);
  const userPrefix = isDoubleCheck ? "REVISI TEKS AI INI MENJADI MANUSIAWI:\n" : "TEKS YANG HARUS DIPARAFRASE:\n";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey.trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: currentPrompt },
          { role: "user", content: userPrefix + chunk },
        ],
        temperature: mode === "creative" ? 0.8 : 0.7,
        thinking: { type: "disabled" },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`DeepSeek API Error: ${response.status} - ${errorBody}`);
    }

    const data = await response.json();
    const msg = data.choices?.[0]?.message;
    const text = msg?.content?.trim() || msg?.reasoning_content?.trim();
    if (!text) throw new Error("DeepSeek returned empty response");

    return text;
  } finally {
    clearTimeout(timeout);
  }
}

// =========================================================================
// MAIN HANDLER
// =========================================================================
export async function POST(request: NextRequest) {
  try {
    const forwarded = request.headers.get("x-forwarded-for");
    const ip = forwarded?.split(",")[0]?.trim() || "unknown";

    const rateLimit = checkRateLimit(ip);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: `Rate limit exceeded. Try again in ${rateLimit.resetIn} seconds.` },
        { status: 429, headers: { "X-RateLimit-Remaining": "0", "X-RateLimit-Reset": String(rateLimit.resetIn) } }
      );
    }

    const body = await request.json();
    const { text, mode, aggressive } = body as {
      text: string;
      mode: ParaphraseMode;
      aggressive?: boolean;
    };

    if (!text || typeof text !== "string" || !text.trim()) {
      return NextResponse.json({ error: "Please provide text to paraphrase." }, { status: 400 });
    }

    if (!["standard", "skripsi", "creative"].includes(mode)) {
      return NextResponse.json({ error: "Invalid mode. Use: standard, skripsi, or creative." }, { status: 400 });
    }

    // Paksa mode agresif jika skripsi, atau ikuti preferensi pengguna
    const isAggressive = mode === "skripsi" || aggressive === true;

    // Support multiple OpenRouter keys (comma-separated)
    const openrouterKeysRaw = process.env.OPENROUTER_API_KEYS || process.env.OPENROUTER_API_KEY || "";
    const openrouterKeys = openrouterKeysRaw.split(",").map(k => k.trim()).filter(k => k.length > 10);
    const orKeyManager = new OpenRouterKeyManager(openrouterKeys);

    const proxyBaseUrl = process.env.PROXY_BASE_URL;
    const hasProxy = !!proxyBaseUrl;

    if (!orKeyManager.hasKeys && !hasProxy) {
      return NextResponse.json(
        { error: "Tidak ada API key yang dikonfigurasi. Set OPENROUTER_API_KEYS di .env.local." },
        { status: 500 }
      );
    }

    const useDeepSeekDirect = process.env.USE_DEEPSEEK_DIRECT === "true";
    const deepSeekKey = process.env.DEEPSEEK_API_KEY || "";

    const chunks = chunkText(text);
    const providers = [];
    if (useDeepSeekDirect) {
      providers.push("DeepSeek Direct API");
    } else {
      if (hasProxy) providers.push(`Hermes Proxy (${proxyBaseUrl})`);
      if (orKeyManager.hasKeys) providers.push(`Hermes AI (${orKeyManager.totalKeys} keys)`);
      if (orKeyManager.hasKeys) providers.push("OpenRouter Free");
    }

    console.log(`Processing ${chunks.length} chunk(s) in "${mode}" mode, aggressive=${isAggressive}, providers: ${providers.join(" → ")}`);

    // =========================================================================
    // SEQUENTIAL CHUNK PROCESSING
    // =========================================================================
    async function processChunk(chunk: string, index: number): Promise<string> {
      let paraphrased = "";

      // --- TIER 0: DEEPSEEK DIRECT ---
      if (useDeepSeekDirect && deepSeekKey) {
        try {
          console.log(`[Chunk ${index + 1}] Trying DeepSeek Direct API...`);
          paraphrased = await paraphraseWithDirectDeepSeek(chunk, mode, deepSeekKey);
        } catch (err) {
          console.warn(`[Chunk ${index + 1}] DeepSeek Direct failed: ${err}`);
        }
      }

      // --- TIER 1: HERMES PROXY ---
      if (!paraphrased && hasProxy) {
        try {
          console.log(`[Chunk ${index + 1}] Trying Hermes Proxy...`);
          const proxyRes = await fetch(`${proxyBaseUrl}/api/paraphrase`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: chunk, mode }),
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
          });
          if (proxyRes.ok) {
            const proxyData = await proxyRes.json();
            if (proxyData.result) paraphrased = proxyData.result;
          }
        } catch (err) {
          console.warn(`[Chunk ${index + 1}] Proxy failed: ${err}`);
        }
      }

      // --- TIER 2: HERMES AI (OpenRouter) ---
      if (!paraphrased && orKeyManager.aliveKeys > 0) {
        try {
          console.log(`[Chunk ${index + 1}] Trying Hermes AI...`);
          paraphrased = await paraphraseWithHermesAI(chunk, mode, orKeyManager);
        } catch (err) {
          console.warn(`[Chunk ${index + 1}] Hermes AI failed: ${err}`);
        }
      }

      // --- TIER 3: OPENROUTER FREE MODELS ---
      if (!paraphrased && orKeyManager.aliveKeys > 0) {
        try {
          console.log(`[Chunk ${index + 1}] Falling back to OpenRouter free models...`);
          paraphrased = await paraphraseWithOpenRouterFree(chunk, mode, orKeyManager);
        } catch (err) {
          console.warn(`[Chunk ${index + 1}] OpenRouter Free failed: ${err}`);
        }
      }

      if (!paraphrased) {
        throw new Error(`Semua layanan AI gagal untuk chunk ${index + 1}/${chunks.length}.`);
      }

      return paraphrased;
    }

    const results: string[] = [];
    for (let i = 0; i < chunks.length; i++) {
      const result = await processChunk(chunks[i], i);
      results.push(result);
    }

    let finalResult = results.join("\n\n");

    // Humanisasi pasca-parafrase, dengan level agresif jika diperlukan
    if (isAggressive) {
      console.log("Applying aggressive humanization (double-pass)...");
      finalResult = humanizeTextAggressive(finalResult, mode);
    } else {
      console.log("Applying standard humanization...");
      finalResult = humanizeText(finalResult, mode);
    }

    return NextResponse.json(
      { result: finalResult },
      { headers: { "X-RateLimit-Remaining": String(rateLimit.remaining) } }
    );
  } catch (error) {
    console.error("Paraphrase API Error:", error);
    const message = error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}