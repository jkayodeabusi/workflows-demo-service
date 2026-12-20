import { test } from "node:test";
import assert from "node:assert/strict";
import { validate, summarize, formatUpdated } from "../../src/lib.mjs";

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

test("formats the update time in UTC", () => {
  assert.equal(formatUpdated("2026-12-20T23:00:00Z"), "Last updated: 2026-12-20 23:00 UTC");
  assert.equal(formatUpdated("not a date"), "Last updated: unknown");
});
