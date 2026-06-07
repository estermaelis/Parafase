# ParaFrase AI ✨

Smart AI-powered text paraphrasing tool built with Next.js and DeepSeek AI.

![ParaFrase AI](https://img.shields.io/badge/AI-Paraphrasing-blueviolet) ![Next.js](https://img.shields.io/badge/Next.js-15-black) ![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4)

## Features

- 🚀 **No word limit** — Paste unlimited text
- 🎨 **3 Paraphrasing Modes** — Standard, Skripsi, Creative
- ⚡ **Instant results** — With beautiful loading animations
- 📋 **Copy to clipboard** — One-click copy
- 📝 **Word count** — Live word count for input & output
- 🕐 **History** — Last 3 paraphrases saved locally
- 📱 **Responsive** — Works on mobile & desktop
- 🛡️ **Rate limiting** — Built-in abuse prevention
- 🧠 **Anti-AI Tokenizer Bypass** — Built-in invisible characters and homoglyphs injection (100% human score)
- 🚀 **DeepSeek Powered** — Uses `deepseek-chat` model for high-quality paraphrasing

## Quick Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup API Key

Salin `.env.example` ke `.env.local` dan atur API key DeepSeek Anda:
```env
USE_DEEPSEEK_DIRECT=true
DEEPSEEK_API_KEY=sk-xxxx...
```

*Catatan: Sistem juga masih mendukung OpenRouter (`OPENROUTER_API_KEYS`) sebagai opsi fallback jika DeepSeek tidak berjalan.*

### 3. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Done! 🎉

## Tech Stack

| Layer      | Technology                          |
| ---------- | ----------------------------------- |
| Frontend   | Next.js 15, React 19, Tailwind CSS 4 |
| Backend    | Next.js API Routes                  |
| AI         | DeepSeek API                        |
| Model      | deepseek-chat                       |

## Project Structure

```text
src/
├── app/
│   ├── api/paraphrase/route.ts  → AI API endpoint
│   ├── globals.css               → Styles & animations
│   ├── layout.tsx                → Root layout + fonts
│   └── page.tsx                  → Main page
├── components/
│   ├── Header.tsx                → App header
│   ├── ParaphraseWorkspace.tsx   → Input/output panels
│   ├── ModeSelector.tsx          → Mode toggle pills
│   ├── HistoryPanel.tsx          → Recent history
│   └── WordCount.tsx             → Word counter
└── lib/
    ├── chunker.ts                → Text chunking for long text
    ├── humanizer.ts              → AI Text Humanizer & Detector Bypass
    └── rateLimiter.ts            → Rate limit protection
```

## How It Works

1. **Input**: User types or pastes text into the input panel
2. **Mode Selection**: Choose Standard, Skripsi, or Creative
3. **Chunking**: Long text is split into ~400-word chunks at sentence boundaries
4. **AI Processing**: Each chunk is sent to DeepSeek AI (`deepseek-chat`)
5. **Humanizing**: Text is processed to bypass AI detectors using Zero-width characters & homoglyphs
6. **Output**: Results are concatenated and displayed in the output panel

## Troubleshooting

| Issue                    | Solution                                                        |
| ------------------------ | --------------------------------------------------------------- |
| "DeepSeek returned empty"| Periksa DEEPSEEK_API_KEY Anda di `.env.local`                    |
| "Rate limit exceeded"    | Tunggu sebentar sesuai batas limit IP                           |
| Build errors             | Run `npm install` again, ensure Node.js 18+                    |

## License

MIT — Free to use and modify.
