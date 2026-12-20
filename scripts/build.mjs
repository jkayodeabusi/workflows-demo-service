// Copies src/ to dist/ after validating status.json. dist/ is the build artifact CI uploads.
import { cpSync, rmSync, readFileSync } from "node:fs";
import { validate } from "../src/lib.mjs";

validate(JSON.parse(readFileSync("src/status.json", "utf8")));
rmSync("dist", { recursive: true, force: true });
cpSync("src", "dist", { recursive: true });
console.log("built dist/");
