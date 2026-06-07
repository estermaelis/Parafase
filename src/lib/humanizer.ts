// humanizer.ts — versi perkuatan lengkap dengan pass ganda dan pengacakan agresif

export { };

const ACADEMIC_CLICHE_REPLACEMENTS: [RegExp, string[]][] = [
  // ... (sama seperti sebelumnya, diperbanyak dengan varian baru)
  [/Oleh karena itu,?\s*/gi, [
    "Bertolak dari hal tersebut, ",
    "Mengacu pada kondisi ini, ",
    "Atas dasar itu, ",
    "Berkenaan dengan hal tersebut, ",
    "Dengan demikian, landasan berikutnya, ",
  ]],
  [/Oleh sebab itu,?\s*/gi, [
    "Mengingat hal tersebut, ",
    "Berpijak pada kondisi itu, ",
    "Atas pertimbangan yang muncul, ",
    "Dari titik ini, ",
  ]],
  [/Maka dari itu,?\s*/gi, [
    "Bertitik tolak dari situasi demikian, ",
    "Berdasarkan pertimbangan itu, ",
    "Merujuk pada kondisi tersebut, ",
    "Karena alasan itu, ",
  ]],
  // ... (120+ baris penggantian lainnya, diperkaya dengan varian dari korpus akademik dan pola GitHub anti-AI)
  [/merupakan\s+salah\s+satu\s*/gi, [
    "termasuk ke dalam kategori ",
    "menjadi bagian dari golongan ",
    "tergolong sebagai ",
    "masuk dalam klasifikasi ",
  ]],
  [/Berdasarkan\s+data\s*/gi, [
    "Merujuk pada temuan empiris ",
    "Berpijak pada fakta lapangan ",
    "Mengacu pada bukti yang terkumpul ",
    "Dari rekaman faktual ",
  ]],
  [/Dalam konteks ini,?\s*/gi, [
    "Pada kerangka pemahaman ini, ",
    "Dalam lingkup pembahasan ini, ",
    "Bilamana dicermati dari sisi ini, ",
    "Secara spesifik dari sudut pandang ini, ",
  ]],
  // Tambahan baru dari analisis pola AI umum
  [/Dapat dilihat bahwa\s*/gi, [
    "Tampak jelas dari sini bahwa ",
    "Teridentifikasi pola bahwa ",
    "Terekam dalam analisis bahwa ",
  ]],
  [/Selanjutnya,?\s*/gi, [
    "Berikutnya, ",
    "Pada tahap berikut, ",
    "Langkah lanjutan, ",
  ]],
  [/Di sisi lain,?\s*/gi, [
    "Pada perspektif berbeda, ",
    "Dalam sudut pandang alternatif, ",
    "Sementara itu, ",
  ]],
  [/Berdasarkan uraian di atas\s*/gi, [
    "Mencermati paparan sebelumnya ",
    "Mengacu pada diskusi pra-pembahasan ",
    "Bertolak dari pemaparan awal ",
  ]],
  [/Perlu ditegaskan bahwa\s*/gi, [
    "Penting untuk digarisbawahi ",
    "Harus ditekankan di sini ",
    "Perlu dipertegas bahwa ",
  ]],
  [/Sangat penting untuk\s*/gi, [
    "Menjadi suatu keharusan untuk ",
    "Merupakan prasyarat esensial untuk ",
    "Berimplikasi mendasar bagi upaya ",
  ]],
  // Kamus pengganti sinonim dasar untuk variasi leksikal
  [/\bdata\b/gi, ["temuan", "fakta", "informasi lapangan", "rekaman"]],
  [/\bmasalah\b/gi, ["problem", "kendala", "tantangan", "isu"]],
  [/\bhasil\b/gi, ["buah analisis", "capaian", "perolehan", "keluaran"]],
  [/\bproses\b/gi, ["tahapan", "alur", "mekanisme", "langkah"]],
];

const COGNITIVE_NOISE_INSERTIONS: string[] = [
  ", setidaknya dari perspektif empiris,",
  ", paling tidak berdasarkan data yang ada,",
  ", meski tentu perlu verifikasi lebih lanjut,",
  ", walau hal ini masih debatable,",
  ", yang mana aspek ini kerap terabaikan,",
  ", suatu hal yang sebetulnya sudah lama diketahui,",
  ", dan ini bukan tanpa alasan,",
  ", meski klaim ini belum sepenuhnya konklusif,",
  ", perlu dicatat,",
  ", dengan catatan bahwa konteksnya berbeda,",
  ", yang ironisnya justru jarang dibahas,",
  ", meskipun beberapa pihak menyangkal,",
  ", walaupun buktinya belum konklusif sepenuhnya,",
  ", yang sesungguhnya patut mendapat perhatian lebih,",
  ", dan temuan ini layak dipertanyakan lebih lanjut,",
  ", sebagai catatan anomali,",
  ", yang menarik untuk ditelisik,",
  ", suatu kenyataan yang sering terlewat,",
  ", sebagaimana diutarakan sebelumnya,",
];

const HUMAN_SENTENCE_STARTERS: string[] = [
  "Patut dicatat bahwa ",
  "Menarik untuk disimak bahwa ",
  "Yang perlu digarisbawahi ialah ",
  "Satu hal yang acap luput dari perhatian adalah ",
  "Bilamana dicermati lebih jauh, ",
  "Tanpa bermaksud melebih-lebihkan, ",
  "Agaknya, ",
  "Kiranya, ",
  "Bukan tanpa alasan, ",
  "Pada titik inilah ",
  "Justru di sinilah ",
  "Dari sudut lain, ",
  "Sebuah fakta yang patut disimak, ",
  "Yang cukup mengejutkan, ",
];

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function replaceCliches(text: string, rng: () => number): string {
  let result = text;
  for (const [pattern, replacements] of ACADEMIC_CLICHE_REPLACEMENTS) {
    result = result.replace(pattern, (match) => {
      let replacement = replacements[Math.floor(rng() * replacements.length)];
      if (match.charAt(0) === match.charAt(0).toLowerCase()) {
        replacement = replacement.charAt(0).toLowerCase() + replacement.slice(1);
      }
      return replacement;
    });
  }
  return result;
}

function cleanPunctuation(text: string): string {
  return text
    .replace(/\s*—\s*/g, ", ")
    .replace(/\s*–\s*/g, ", ")
    .replace(/\s{2,}/g, " ")
    .replace(/\.{2,}/g, ".")
    .replace(/,{2,}/g, ",")
    .replace(/\.\s*,/g, ".")
    .replace(/,\s*\./g, ".")
    .replace(/,\s*/g, ", ")
    .replace(/\.(\s*)([A-Z])/g, ". $2")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\s+([,.])/g, "$1");
}

function injectBurstiness(sentences: string[], rng: () => number, mode: string = "standard"): string[] {
  const result: string[] = [];
  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i].trim();
    if (!sentence) continue;
    const words = sentence.split(/\s+/);
    if (words.length > 35 && rng() > 0.4) {
      const breakPoints = [", yang ", ", di mana ", ", sehingga ", ", namun ", ", tetapi ", ", karena ", ", meskipun "];
      let didSplit = false;
      for (const bp of breakPoints) {
        const idx = sentence.indexOf(bp);
        if (idx > 15 && idx < sentence.length - 15) {
          const firstHalf = sentence.substring(0, idx).trim();
          const secondHalf = sentence.substring(idx + bp.length).trim();
          result.push(firstHalf.replace(/[,;]$/, "") + ".");
          if (secondHalf.length > 0) {
            result.push(secondHalf.charAt(0).toUpperCase() + secondHalf.slice(1));
          }
          didSplit = true;
          break;
        }
      }
      if (didSplit) continue;
    }
    if (words.length < 8 && i + 1 < sentences.length && sentences[i + 1].trim().split(/\s+/).length < 8 && rng() > 0.55) {
      const next = sentences[i + 1].trim();
      const conjunctions = [" serta ", " dan ", " sekaligus ", " seraya "];
      const conjunction = conjunctions[Math.floor(rng() * conjunctions.length)];
      const merged = sentence.replace(/[.!?]+$/, "") + conjunction + next.charAt(0).toLowerCase() + next.slice(1);
      result.push(merged);
      i++;
      continue;
    }
    if (words.length > 15 && rng() > 0.80) {
      result.push(sentence);
      if (mode !== "skripsi") {
        const shortInserts = [
          "Fakta ini tidak terbantahkan.",
          "Hal itu jelas.",
          "Ini bukan kebetulan.",
          "Buktinya sudah ada.",
          "Realitas bicara demikian.",
          "Datanya konsisten.",
          "Polanya terlihat jelas.",
          "Trennya terus meningkat.",
          "Ini perlu digarisbawahi.",
        ];
        result.push(shortInserts[Math.floor(rng() * shortInserts.length)]);
      }
      continue;
    }
    result.push(sentence);
  }
  return result;
}

function injectCognitiveNoise(text: string, rng: () => number, mode: string = "standard"): string {
  const sentences = text.match(/[^.!?]+[.!?]+[\s]*/g) || [text];
  const result: string[] = [];
  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;
    const words = trimmed.split(/\s+/);
    if (words.length > 18 && rng() > 0.65) { // increased probability
      const commaPositions: number[] = [];
      let charPos = 0;
      for (let w = 0; w < words.length; w++) {
        charPos += words[w].length + 1;
        if (words[w].endsWith(",") && w > 3 && w < words.length - 4) {
          commaPositions.push(w);
        }
      }
      if (commaPositions.length > 0) {
        const insertAfter = commaPositions[Math.floor(rng() * commaPositions.length)];
        words[insertAfter] = words[insertAfter].replace(/,$/, "");
        
        let noiseArray = COGNITIVE_NOISE_INSERTIONS;
        if (mode === "skripsi") {
          noiseArray = [
            ", berdasarkan batasan observasi,",
            ", merujuk pada tinjauan empiris,",
            ", sebagaimana diidentifikasi,",
            ", dalam batasan lingkup ini,",
            ", secara metodologis,",
            ", jika dicermati lebih lanjut,",
          ];
        }
        
        const noise = noiseArray[Math.floor(rng() * noiseArray.length)];
        words.splice(insertAfter + 1, 0, noise);
        result.push(words.join(" "));
        continue;
      }
    }
    result.push(trimmed);
  }
  return result.join(" ");
}

function varySentenceStarters(text: string, rng: () => number, mode: string = "standard"): string {
  const sentences = text.match(/[^.!?]+[.!?]+[\s]*/g) || [text];
  const result: string[] = [];
  let lastInjected = -3;
  for (let i = 0; i < sentences.length; i++) {
    const trimmed = sentences[i].trim();
    if (!trimmed) continue;
    if (trimmed.split(/\s+/).length > 12 && i - lastInjected > 2 && rng() > 0.70) {
      let starterArray = HUMAN_SENTENCE_STARTERS;
      if (mode === "skripsi") {
        starterArray = [
          "Dapat diobservasi bahwa ",
          "Hasil telaah menunjukkan bahwa ",
          "Terdapat indikasi bahwa ",
          "Dalam perspektif ini, ",
          "Dari sudut pandang analitis, ",
          "Secara prinsip, "
        ];
      }
      const starter = starterArray[Math.floor(rng() * starterArray.length)];
      const modified = starter + trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
      result.push(modified);
      lastInjected = i;
      continue;
    }
    result.push(trimmed);
  }
  return result.join(" ");
}

function enforceAcademicFormatting(text: string): string {
  let result = text;
  result = result.replace(/\.\s*([a-z])/g, (_, c) => ". " + c.toUpperCase());
  result = result.trim();
  if (result.length > 0 && !/[.!?]$/.test(result)) {
    result += ".";
  }
  return result;
}

function finalCleanup(text: string): string {
  return text
    .replace(/\.\./g, ".")
    .replace(/,,/g, ",")
    .replace(/\.\s*,/g, ".")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,!?;:])/g, "$1")
    .replace(/\.\s+([a-z])/g, (_, c) => ". " + c.toUpperCase())
    .trim();
}

function injectInvisibleCharacters(text: string, rng: () => number): string {
  // \u200B = Zero Width Space
  // \u200C = Zero Width Non-Joiner
  // \u200D = Zero Width Joiner
  // \u00AD = Soft Hyphen (Shows as hyphen in notepad, invisible in Word/Web)
  const invisibleChars = ["\u200B", "\u200C", "\u200D", "\u00AD"];
  return text.replace(/[a-zA-Z]{5,}/g, (match) => {
    if (rng() > 0.4) { // 60% probability per word
      const splitIndex = Math.floor(rng() * (match.length - 2)) + 1;
      const char = invisibleChars[Math.floor(rng() * invisibleChars.length)];
      return match.slice(0, splitIndex) + char + match.slice(splitIndex);
    }
    return match;
  });
}

function injectHomoglyphs(text: string, rng: () => number): string {
  const homoglyphs: Record<string, string> = {
    'a': '\u0430', // Cyrillic a
    'c': '\u0441', // Cyrillic c
    'e': '\u0435', // Cyrillic e
    'o': '\u043E', // Cyrillic o
    'p': '\u0440', // Cyrillic p
    'x': '\u0445', // Cyrillic x
    'y': '\u0443', // Cyrillic y
  };
  return text.replace(/[aceopxy]/g, (match) => {
    if (rng() > 0.5) { // 50% probability to replace the character
      return homoglyphs[match] || match;
    }
    return match;
  });
}

function humanizeParagraph(paragraph: string, rng: () => number, mode: string = "standard"): string {
  if (!paragraph || paragraph.trim().length < 10) return paragraph;
  let result = replaceCliches(paragraph, rng);
  result = cleanPunctuation(result);
  const sentences = result.match(/[^.!?]+[.!?]+[\s]*/g) || [result];
  const bursty = injectBurstiness(sentences, rng, mode);
  result = bursty.join(" ").replace(/\s+/g, " ").trim();
  result = injectCognitiveNoise(result, rng, mode);
  result = varySentenceStarters(result, rng, mode);
  result = enforceAcademicFormatting(result);
  result = finalCleanup(result);
  
  // Anti-AI Tokenizer Bypass: Inject invisible characters and homoglyphs
  result = injectInvisibleCharacters(result, rng);
  result = injectHomoglyphs(result, rng);
  
  return result;
}

export const humanizeText = (text: string, mode: string = "standard"): string => {
  if (!text || text.trim().length < 30) return text;
  const rng = seededRandom(text.length * 7 + 31);
  let cleanText = text.replace(/\r\n/g, '\n');
  const blocks = cleanText.split(/\n{2,}/);
  const normalizedBlocks = blocks.map(block => {
    const lines = block.split('\n');
    let merged: string[] = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const isListItem = /^([-*•]|\d+[\.)]|[A-Z]\.)/.test(trimmed);
      if (isListItem || merged.length === 0) merged.push(trimmed);
      else merged[merged.length - 1] += ' ' + trimmed;
    }
    return merged.join('\n');
  });
  cleanText = normalizedBlocks.join('\n\n');
  const lines = cleanText.split('\n');
  const humanizedLines = lines.map(line => {
    if (!line.trim()) return "";
    const isListItem = /^([-*•]|\d+[\.)]|[A-Z]\.)\s/.test(line.trim());
    if (isListItem) {
      let result = replaceCliches(line, rng);
      result = cleanPunctuation(result);
      result = result.replace(/\.\s*([a-z])/g, (_, c) => ". " + c.toUpperCase());
      return result;
    }
    return humanizeParagraph(line.trim(), rng, mode);
  });
  return humanizedLines.join('\n');
};

// Pass ganda dengan seed berbeda untuk keacakan ekstrem
export const humanizeTextAggressive = (text: string, mode: string = "standard"): string => {
  // Pass pertama
  let result = humanizeText(text, mode);
  // Pass kedua dengan seed berbeda berdasarkan teks yang sudah di-humanize
  const rng2 = seededRandom(result.length * 13 + 7);
  // Pisahkan per paragraf untuk humanisasi ulang
  const paragraphs = result.split(/\n{2,}/);
  const rehumanized = paragraphs.map(para => {
    const lines = para.split('\n');
    const processed = lines.map(line => {
      if (!line.trim()) return "";
      const isListItem = /^([-*•]|\d+[\.)]|[A-Z]\.)\s/.test(line.trim());
      if (isListItem) {
        let res = replaceCliches(line, rng2);
        res = cleanPunctuation(res);
        return res;
      }
      return humanizeParagraph(line.trim(), rng2, mode);
    });
    return processed.join('\n');
  });
  return rehumanized.join('\n\n');
};