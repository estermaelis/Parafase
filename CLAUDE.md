> Template ini otomatis kebaca tiap sesi Google Antigravity, GAK peduli lo pake akun Google yang mana. File .memory/ isinya yang bakal nyelametin konteks lo pas pindah-pindah akun.

---

## Tech Stack
- **Frontend:** Next.js 15 + React 19 + TypeScript + Tailwind CSS 4
- **Backend:** Next.js API Routes (App Router)
- **AI:** Google Generative AI (@google/generative-ai)
- **File Parsing:** mammoth (DOCX), pdf-parse (PDF)
- **Database:** N/A
- **Deployment:** [isi cara deploy]

## Project Structure
```
📁 PARAFRASE/
├── src/
│   └── app/
│       └── api/
│           └── paraphrase/
│               └── route.ts    ← API endpoint parafrase
├── .env.local                  ← API keys
├── .env.example                ← Template env
├── next.config.ts
├── tsconfig.json
├── postcss.config.mjs
├── package.json
└── node_modules/
```

---

### SEBELUM MULAI KERJA:
1. **Baca `.memory/session_log.md`** — buat tau progress terakhir dari sesi sebelumnya
2. **Baca `.memory/decisions.md`** — buat tau keputusan arsitektur yang udah diambil
3. Kalo ada file `TODO.md` atau `NEXT_STEPS.md`, baca juga

### SETELAH SELESAI TUGAS:
1. **Append summary** ke `.memory/session_log.md` pake format di bawah
2. Kalo ada **keputusan penting** (ganti library, refactor besar, ubah arsitektur), catat juga di `.memory/decisions.md`
3. Kalo masih ada yang harus dikerjain selanjutnya, tulis di bagian Next Steps

### FORMAT APPEND SESSION_LOG:
Jalankan perintah ini di terminal setelah selesai:

```bash
cat >> .memory/session_log.md << 'EOF'

## Sesi $(date '+%Y-%m-%d %H:%M') - [Judul Tugas]
**Akun:** [google-1 / google-2 / dst]
**Durasi:** [berapa lama]

### ✅ Yang Dikerjain
- [x] Fitur/Perbaikan A
- [x] Refactor B
- [x] Bugfix C

### 📁 File yang Diubah
- `path/ke/file1.ts` — nambah fungsi X
- `path/ke/file2.ts` — ubah logic Y
- `path/ke/file3.ts` — hapus method Z

### 🧠 Keputusan Penting
- Pake library Z instead of W karena [alasan]
- Struktur folder diubah jadi [struktur baru]

### ⏭️ Next Steps
- [ ] Lanjut fitur C
- [ ] Testing module D

### 📊 Status: 🟢 Lanjut / 🟡 Pending / 🔴 Stuck
EOF
```

Atau pake helper script kalo males ngetik panjang:

```bash
./.memory/save-session.sh "Judul Tugas" "google-1" "🟢 Lanjut" "- Fitur A selesai\n- Refactor B"
```

---

## Coding Convention
- Pake TypeScript strict mode
- Next.js App Router (src/app/)
- Tailwind CSS 4 untuk styling
- API routes di src/app/api/
- Functional components + React hooks

## Environment & Config
- Node version: LTS
- Package manager: npm
- Port: 3000 (default Next.js)
- Environment variables: lihat .env.example

## Notes Penting
- App ini parafrase teks/dokumen menggunakan Google Generative AI
- Support input dari file DOCX (mammoth) dan PDF (pdf-parse)
- API key Gemini disimpan di .env.local
