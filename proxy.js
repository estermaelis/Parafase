/**
 * Hermes Proxy Server — API proxy buat Parafrase AI
 * 
 * Cara jalanin:
 *   node proxy.js
 * 
 * Cara pake dari app Parafrase:
 *   Set PROXY_BASE_URL=http://IP-WSL:4001 di .env.local
 *   route.ts otomatis bakal call proxy ini dulu sebelum OpenRouter langsung
 * 
 * Proxy ini pake 22 OpenRouter keys dari Hermes Agent (auth.json)
 * Auto-rotate kalo kena rate limit / error
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

// =========================================================================
// OpenRouter Multi-Key Manager
// =========================================================================
class KeyManager {
  constructor(keys) {
    this.keys = keys;
    this.deadKeys = new Set();
    this.currentIndex = 0;
  }

  get aliveKeys() {
    return this.keys.length - this.deadKeys.size;
  }

  getNextKey() {
    for (let attempt = 0; attempt < this.keys.length; attempt++) {
      const idx = (this.currentIndex + attempt) % this.keys.length;
      if (!this.deadKeys.has(idx)) {
        this.currentIndex = (idx + 1) % this.keys.length;
        return this.keys[idx];
      }
    }
    return null;
  }

  markKeyDead(key) {
    const idx = this.keys.indexOf(key);
    if (idx !== -1) {
      this.deadKeys.add(idx);
      console.log(`[Keys] Key #${idx + 1} marked dead (${this.aliveKeys}/${this.keys.length} remaining)`);
    }
  }
}

// Initialize keyManager with empty array (will be populated by loadKeys)
const keyManager = new KeyManager([]);
const AUTH_PATH = path.join(process.env.HOME || "/home/ihzaa", ".hermes", "auth.json");

function loadKeys() {
  try {
    const raw = fs.readFileSync(AUTH_PATH, "utf-8");
    const data = JSON.parse(raw);
    const pool = data?.credential_pool?.openrouter || [];
    const loadedKeys = pool
      .map((e) => e.access_token)
      .filter((k) => k && k.startsWith("sk-or-v1"));
    keyManager.keys = loadedKeys;
    keyManager.deadKeys.clear();
    console.log(`Loaded ${loadedKeys.length} OpenRouter keys`);
    return loadedKeys.length;
  } catch (err) {
    console.error("Failed to load keys:", err.message);
    return 0;
  }
}

// =========================================================================
// Fetch with timeout
// =========================================================================
function fetchWithTimeout(url, options, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    fetch(url, { ...options, signal: controller.signal })
      .then((res) => {
        clearTimeout(timeout);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timeout);
        reject(err);
      });
  });
}

// =========================================================================
// System Prompts (sama persis dengan route.ts)
// =========================================================================
const SYSTEM_BASE = "Instruksi Utama: Lakukan parafrase tingkat lanjut pada teks berbahasa Indonesia berikut.";

const MODE_PROMPTS = {
  standard: "MODE STANDARD: Kalimat formal analitis namun praktis. Hindari penggunaan preposisi yang bertele-tele.",
  skripsi: "MODE SKRIPSI: Formal kaku tingkat tinggi. Teks harus murni pasif ('diketahui bahwa', 'tampak jelas bahwa'). Dilarang merujuk pada 'penulis' kecuali disyaratkan.",
  creative: "MODE CREATIVE: Opini atau esai saintifik populer. Buat gaya bahasanya sangat mengalir namun tidak meninggalkan kerangka empiris PUEBI.",
};

const DOUBLE_CHECK_PROMPT = "Instruksi: Teks di bawah ini baru saja dihasilkan oleh AI tahap pertama dan MASIH TERDETEKSI 100% SEBAGAI AI. Tugas Anda adalah melakukan DOUBLE-CHECK dan ROMBAK TOTAL strukturnya agar lolos AI Detector. Hasil akhir Anda HANYA berupa teks rombakan. NO INTRO. NO OUTRO.";

function buildPrompt(mode, isDoubleCheck) {
  if (isDoubleCheck) return DOUBLE_CHECK_PROMPT;
  return SYSTEM_BASE + " " + (MODE_PROMPTS[mode] || MODE_PROMPTS.standard);
}

// =========================================================================
// Core: call OpenRouter
// =========================================================================
async function callOpenRouter(chunk, mode, isDoubleCheck) {
  const apiUrl = "https://openrouter.ai/api/v1/chat/completions";
  const systemPrompt = buildPrompt(mode, isDoubleCheck);
  const userPrefix = isDoubleCheck ? "REVISI:\n" : "TEKS:\n";

  const maxAttempts = Math.min(3, keyManager.keys.length);
  let lastError = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const apiKey = keyManager.getNextKey();
    if (!apiKey) break;

    try {
      const response = await fetchWithTimeout(apiUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey.trim()}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://proxy.parafrase.ai",
          "X-Title": "Parafrase AI Proxy",
        },
        body: JSON.stringify({
          model: "tencent/hy3-preview:free",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrefix + chunk },
          ],
          max_tokens: 4096,
          temperature: mode === "creative" ? 0.85 : mode === "skripsi" ? 0.78 : 0.75,
        }),
      });

      if (response.status === 429 || response.status === 402) {
        console.log(`[RateLimit] ${response.status}, switching key...`);
        keyManager.markKeyDead(apiKey);
        continue;
      }

      if (!response.ok) {
        const errBody = await response.text();
        console.error(`[HTTP ${response.status}]`, errBody.substring(0, 150));
        throw new Error(`ERR_${response.status}`);
      }

      const data = await response.json();
      const text = data.choices?.[0]?.message?.content?.trim();
      if (text) return text;
    } catch (err) {
      lastError = err;
      if (err.name === "AbortError") {
        keyManager.markKeyDead(apiKey);
      } else if (!String(err).includes("ERR_")) {
        keyManager.markKeyDead(apiKey);
      }
    }
  }
  throw lastError || new Error("ALL_KEYS_EXHAUSTED");
}

// =========================================================================
// Parse request body
// =========================================================================
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => { try { resolve(JSON.parse(body)); } catch (e) { reject(new Error("Invalid JSON")); } });
    req.on("error", reject);
  });
}

// =========================================================================
// HTTP Server
// =========================================================================
const PORT = parseInt(process.env.PROXY_PORT || "4001");
const HOST = "0.0.0.0";

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }

  if (req.method === "GET" && (req.url === "/" || req.url === "/health")) {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", keys: keyManager.aliveKeys }));
    return;
  }

  if (req.method === "POST" && req.url === "/api/paraphrase") {
    try {
      const body = await parseBody(req);
      const { text, mode = "standard" } = body;

      if (!text || typeof text !== "string" || !text.trim()) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: "text is required" }));
        return;
      }

      if (keyManager.aliveKeys === 0) {
        res.writeHead(503);
        res.end(JSON.stringify({ error: "No alive OpenRouter keys" }));
        return;
      }

      console.log(`\n[Proxy] mode=${mode}, text=${text.substring(0,50)}..., keys=${keyManager.aliveKeys}`);

      let result = await callOpenRouter(text, mode, false);

      // Double check
      try {
        const rewritten = await callOpenRouter(result, mode, true);
        if (rewritten && rewritten.length > 20) result = rewritten;
      } catch (e) {}

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ result, provider: "hermesai" }));
    } catch (err) {
      console.error("[Error]", err.message);
      res.writeHead(500);
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: "Not found" }));
});

// Start
if (loadKeys() > 0) {
  setInterval(loadKeys, 5 * 60 * 1000);
  server.listen(PORT, HOST, () => console.log(`\n🚀 Proxy: http://${HOST}:${PORT} (${keyManager.aliveKeys} keys alive)`));
} else {
  console.error("❌ No OpenRouter keys found");
  process.exit(1);
}
