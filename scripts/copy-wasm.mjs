import fs from "node:fs";
import path from "node:path";

const src = path.resolve("node_modules/sql.js/dist/sql-wasm.wasm");
const destDir = path.resolve("public");
const dest = path.join(destDir, "sql-wasm.wasm");

if (!fs.existsSync(src)) {
  console.warn("[copy-wasm] sql-wasm.wasm not found yet, skipping.");
  process.exit(0);
}

fs.mkdirSync(destDir, { recursive: true });
fs.copyFileSync(src, dest);
console.log("[copy-wasm] Copied sql-wasm.wasm to public/sql-wasm.wasm");
