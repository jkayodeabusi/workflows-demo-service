// Security regression tests against the deployed site. security-dynamic.yml runs them with
// TARGET_URL set to staging (regression-command: npm run test:security).
import { test } from "node:test";
import assert from "node:assert/strict";

const base = (process.env.TARGET_URL ?? "").replace(/\/?$/, "/");

test("TARGET_URL is set", () => assert.ok(base.startsWith("https://"), "set TARGET_URL to the https staging URL"));

test("page ships a strict Content-Security-Policy", async () => {
  const html = await (await fetch(base)).text();
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? "";
  assert.match(csp, /script-src 'self'/);
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval/);
  assert.match(csp, /object-src 'none'/);
});

test("no inline scripts", async () => {
  const html = await (await fetch(base)).text();
  assert.equal((html.match(/<script(?![^>]*\ssrc=)[^>]*>/g) ?? []).length, 0);
});

test("client code never writes HTML", async () => {
  const js = await (await fetch(new URL("app.mjs", base))).text();
  assert.doesNotMatch(js, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
});
