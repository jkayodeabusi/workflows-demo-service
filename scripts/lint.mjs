// Minimal lint with no dependencies: every module parses, and src/ never writes HTML from data.
import { readdirSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const banned = [/\.innerHTML\s*=/, /\.outerHTML\s*=/, /insertAdjacentHTML\(/, /document\.write\(/, /\beval\(/];
let failed = 0;
for (const dir of ["src", "scripts", "test/unit", "test/security"]) {
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".mjs"))) {
    const path = join(dir, f);
    execFileSync(process.execPath, ["--check", path]);
    if (dir === "src") {
      readFileSync(path, "utf8").split("\n").forEach((line, i) => {
        if (banned.some((re) => re.test(line))) { console.error(`${path}:${i + 1}: writes HTML or evaluates code: ${line.trim()}`); failed++; }
      });
    }
  }
}
if (failed) process.exit(1);
console.log("lint ok");
