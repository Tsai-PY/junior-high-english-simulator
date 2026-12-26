/**
 * 108 課綱基本 1,200 字字彙骨幹驗證腳本 (對應規格書 4.3 步驟 5 & 驗收 T04/T05)
 * 執行方式：node scripts/verify_vocab.js
 */
const fs = require("fs");
const path = require("path");

global.window = {};
require(path.join(__dirname, "..", "vocab_backbone.js"));

const data = global.window.VOCAB_BACKBONE;
if (!data || !Array.isArray(data.words) || !Array.isArray(data.themes)) {
  console.error("ERROR: VOCAB_BACKBONE missing words or themes array.");
  process.exit(1);
}

const themeSet = new Set(data.themes);
const idSet = new Set();
const wordSet = new Set();
let errors = 0;
let basicCount = 0;

data.words.forEach((entry, i) => {
  const ctx = `Row ${i + 1} (${entry.id || "?"} / ${entry.word || "?"})`;
  if (!entry.id || !entry.word || !Array.isArray(entry.pos) || entry.pos.length === 0 || !entry.zh || !entry.theme || !entry.level) {
    console.error(`Missing required field at ${ctx}`);
    errors++;
  }
  if (idSet.has(entry.id)) {
    console.error(`Duplicate id: ${entry.id}`);
    errors++;
  }
  idSet.add(entry.id);

  const normWord = String(entry.word || "").trim().toLowerCase();
  if (wordSet.has(normWord)) {
    console.error(`Duplicate word: ${entry.word}`);
    errors++;
  }
  wordSet.add(normWord);

  if (!themeSet.has(entry.theme)) {
    console.error(`Invalid theme "${entry.theme}" at ${ctx}`);
    errors++;
  }
  if (entry.level === "basic") basicCount++;
});

console.log(`Themes: ${data.themes.length}`);
console.log(`Total words: ${data.words.length} (basic: ${basicCount})`);
console.log(`Errors: ${errors}`);

if (errors > 0 || basicCount !== 1200) {
  console.error(`FAILED: Expected 1200 basic words with 0 errors (got ${basicCount} basic, ${errors} errors).`);
  process.exit(1);
}
console.log("PASSED: T04 & T05 vocabulary backbone checks succeeded!");
