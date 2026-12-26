/**
 * 108 課綱完整 2,000 字字彙骨幹驗證腳本 (對應 v1.1 規格書 T04 & T05)
 * 檢核：basic === 1200、common === 800、total === 2000、exam_core 與 level 一致、grade_band 完整、無重複
 */
const path = require("path");

global.window = {};
require(path.join(__dirname, "..", "vocab_backbone.js"));

const data = global.window.VOCAB_BACKBONE;
if (!data || !Array.isArray(data.words) || !Array.isArray(data.themes)) {
  console.error("ERROR: VOCAB_BACKBONE missing words or themes array.");
  process.exit(1);
}

const themeSet = new Set(data.themes);
const validBands = new Set(["grade7", "grade8", "grade9"]);
const idSet = new Set();
const wordSet = new Set();
let errors = 0;
let basicCount = 0;
let commonCount = 0;
const bandCounts = { grade7: 0, grade8: 0, grade9: 0 };

data.words.forEach((entry, i) => {
  const ctx = `Row ${i + 1} (${entry.id || "?"} / ${entry.word || "?"})`;
  if (!entry.id || !entry.word || !Array.isArray(entry.pos) || entry.pos.length === 0 || !entry.zh || !entry.theme || !entry.level) {
    console.error(`Missing required field at ${ctx}`);
    errors++;
  }
  if (typeof entry.exam_core !== "boolean") {
    console.error(`Missing boolean exam_core at ${ctx}`);
    errors++;
  }
  if (!validBands.has(entry.grade_band)) {
    console.error(`Invalid grade_band "${entry.grade_band}" at ${ctx}`);
    errors++;
  } else {
    bandCounts[entry.grade_band]++;
  }
  if (entry.level === "basic" && entry.exam_core !== true) {
    console.error(`exam_core mismatch for basic word at ${ctx}`);
    errors++;
  }
  if (entry.level === "common" && entry.exam_core !== false) {
    console.error(`exam_core mismatch for common word at ${ctx}`);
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
  else if (entry.level === "common") commonCount++;
});

console.log(`Themes: ${data.themes.length}`);
console.log(`Total words: ${data.words.length} (basic: ${basicCount}, common: ${commonCount})`);
console.log(`Grade bands:`, bandCounts);
console.log(`Errors: ${errors}`);

if (errors > 0 || basicCount !== 1200 || commonCount !== 800 || data.words.length !== 2000) {
  console.error(`FAILED: Expected basic=1200, common=800, total=2000, errors=0.`);
  process.exit(1);
}
console.log("PASSED: v1.1 T04 & T05 2,000-word vocabulary backbone checks succeeded!");
