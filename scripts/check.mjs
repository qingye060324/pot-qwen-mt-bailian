import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const files = ["src/info.json", "src/main.js", "src/icon.svg", "README.md", "LICENSE"];
const privacyPatterns = [
  /sk-[A-Za-z0-9_-]{8,}/g,
  /Bearer\s+[A-Za-z0-9._-]{12,}/gi,
  /C:\\Users\\/gi,
  /AppData/gi,
  /codex-clipboard/gi
];
for (const file of files) {
  const bytes = await readFile(resolve(root, file));
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    throw new Error(`${file} contains UTF-8 BOM`);
  }
  const text = bytes.toString("utf8");
  for (const pattern of privacyPatterns) {
    pattern.lastIndex = 0;
    if (pattern.test(text)) throw new Error(`${file} matched privacy pattern ${pattern}`);
  }
}
const info = JSON.parse(await readFile(resolve(root, "src/info.json"), "utf8"));
if (info.id !== "plugin.com.pot-app.qwen-mt-bailian") throw new Error("Unexpected plugin id");
if (!info.needs[2].options["qwen-mt-flash"]) throw new Error("Default model is missing");
console.log("Checks passed");
