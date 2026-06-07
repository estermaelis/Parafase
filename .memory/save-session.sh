#!/bin/bash
# save-session.sh - Helper buat nyimpen session log
# Pake: ./save-session.sh "Judul" "google-1" "🟢 Lanjut" "- Fitur A\n- Fitur B"
# Atau: ./save-session.sh "Judul" "google-1" "🟢 Lanjut" "Keterangan bebas"

JUDUL="$1"
AKUN="$2"
STATUS="$3"
CATATAN="$4"

if [ -z "$JUDUL" ] || [ -z "$AKUN" ] || [ -z "$STATUS" ]; then
  echo "⚠️  Pake: $0 \"Judul\" \"google-1\" \"🟢 Lanjut\" \"- catatan\""
  exit 1
fi

TIMESTAMP=$(date '+%Y-%m-%d %H:%M')
DIR="$(cd "$(dirname "$0")" && pwd)"
FILE="$DIR/session_log.md"

cat >> "$FILE" << EOF

## Sesi $TIMESTAMP - $JUDUL
**Akun:** $AKUN

### ✅ Yang Dikerjain
$CATATAN

### 📊 Status: $STATUS
EOF

echo "✅ Session log saved: $TIMESTAMP - $JUDUL"
