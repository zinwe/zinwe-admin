// Run: node --test tests/   (Node 22.6+ strips the types)
import test from "node:test";
import assert from "node:assert/strict";
import { contextLine, kindOf, KIND_CHIP, KINDS } from "../src/pages/issueKind.ts";

test("missing or unknown kind is a problem (old server renders as today)", () => {
  assert.equal(kindOf({}), "problem");
  assert.equal(kindOf({ kind: "weird" }), "problem");
  assert.equal(kindOf({ kind: "problem" }), "problem");
});
test("question and idea keep their kind and have chips; problem has none", () => {
  assert.equal(kindOf({ kind: "question" }), "question");
  assert.equal(kindOf({ kind: "idea" }), "idea");
  assert.equal(KIND_CHIP.question, "Question");
  assert.equal(KIND_CHIP.idea, "Feature request");
  assert.equal(KIND_CHIP.problem, undefined);
  assert.deepEqual(KINDS.map((k) => k[1]), ["Problems", "Questions", "Feature requests"]);
});
test("kind and source filters combine", () => {
  const rows = [
    { source: "member", kind: "question" },
    { source: "member", kind: "idea" },
    { source: "owner" },
    { source: "owner", kind: "question" },
  ];
  const f = rows.filter((r) => r.source === "member" && kindOf(r) === "question");
  assert.equal(f.length, 1);
});
test("details line starts with the Zinwe version on member reports", () => {
  const line = contextLine({ agent_version: "1.6.0", platform: "Windows 11", language: "en-IN" });
  assert.equal(line, "Zinwe 1.6.0 · Windows 11 · en-IN");
});
test("browser reports are unchanged", () => {
  assert.equal(
    contextLine({ browser: "Chrome 131", platform: "Windows", viewport: "1366x768", online: "no" }),
    "Chrome 131 · Windows · 1366x768 window · offline",
  );
  assert.equal(contextLine({}), "");
});
