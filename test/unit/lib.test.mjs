import { test } from "node:test";
import assert from "node:assert/strict";
import { validate, summarize } from "../../src/lib.mjs";

test("all operational", () => {
  assert.equal(summarize([{ name: "API", state: "operational" }]), "All systems operational");
});

test("counts services that need attention", () => {
  const s = [{ name: "A", state: "operational" }, { name: "B", state: "degraded" }];
  assert.equal(summarize(s), "1 of 2 services need attention");
});

test("rejects unknown states", () => {
  assert.throws(() => validate({ services: [{ name: "A", state: "<img src=x>" }] }), /unknown state/);
});
