/**
 * Get Hermes OpenRouter keys
 * Jalanin di WSL: node get_keys.js
 * Output: OPENROUTER_API_KEYS=xxx,yyy,zzz
 * Copy outputnya ke .env.local di device manapun
 */
const fs = require("fs");
const path = require("path");

const authPath = path.join(process.env.HOME || "/home/ihzaa", ".hermes", "auth.json");
const raw = fs.readFileSync(authPath, "utf-8");
const data = JSON.parse(raw);
const pool = data?.credential_pool?.openrouter || [];
const keys = pool
  .map((e) => e.access_token)
  .filter((k) => k && k.startsWith("sk-or-v1"));

if (keys.length === 0) {
  console.error("No keys found!");
  process.exit(1);
}

// Print as .env format
console.log("# Hermes AI - OpenRouter Keys (" + keys.length + " keys)");
console.log("# Auto-rotation, model: tencent/hy3-preview:free");
console.log("OPENROUTER_API_KEYS=" + keys.join(","));
