import { cp, mkdir, rm } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

const root = resolve(import.meta.dirname, "..");
const source = join(root, "src");
const dist = join(root, "dist");
const stage = join(dist, "plugin.com.pot-app.qwen-mt-bailian");
const output = join(dist, "plugin.com.pot-app.qwen-mt-bailian.potext");
const archive = join(dist, "plugin.com.pot-app.qwen-mt-bailian.zip");

await rm(dist, { recursive: true, force: true });
await mkdir(stage, { recursive: true });
for (const file of ["main.js", "info.json", "icon.svg"]) {
  await cp(join(source, file), join(stage, file));
}
await cp(join(root, "README.md"), join(stage, "README.md"));

if (process.platform === "win32") {
  const sourceGlob = `${stage.replaceAll("'", "''")}\\*`;
  const destination = archive.replaceAll("'", "''");
  execFileSync("powershell", ["-NoProfile", "-Command", `Compress-Archive -Path '${sourceGlob}' -DestinationPath '${destination}' -Force`], { stdio: "inherit" });
  await cp(archive, output);
  await rm(archive, { force: true });
} else {
  execFileSync("zip", ["-q", "-r", output, "."], { cwd: stage, stdio: "inherit" });
}
console.log(`Built ${basename(output)}`);
