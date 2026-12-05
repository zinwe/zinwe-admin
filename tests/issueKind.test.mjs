// Run: node --test tests/   (Node 22.6+ strips the types)
import test from "node:test";
import assert from "node:assert/strict";
import { contextLine, filterRows, kindOf, KIND_CHIP, KINDS, parseKind, statusCounts } from "../src/pages/issueKind.ts";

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
const rows = [
  { source: "member", kind: "question", status: "new" },
  { source: "member", kind: "idea", status: "new" },
  { source: "member", kind: "idea", status: "fixed" },
  { source: "owner", status: "looking" },
  { source: "owner", kind: "question", status: "closed" },
  { status: "new" },
];
test("parseKind reads ?kind= and ignores unknown values", () => {
  assert.equal(parseKind("idea"), "idea");
  assert.equal(parseKind("nope"), null);
  assert.equal(parseKind(null), null);
});
test("filterRows: kind and source combine, status applies on top", () => {
  assert.equal(filterRows(rows, { kind: "question", source: "member", status: "all" }).length, 1);
  assert.equal(filterRows(rows, { kind: "idea", source: null, status: "open" }).length, 1);
  assert.equal(filterRows(rows, { kind: "idea", source: null, status: "fixed" }).length, 1);
  assert.equal(filterRows(rows, { kind: null, source: "owner", status: "open" }).length, 2); // no source = owner
  assert.equal(filterRows(rows, { kind: "problem", source: null, status: "all" }).length, 2);
});
test("status chip counts follow the kind filter, and the server's when none is picked", () => {
  const server = { new: 9, looking: 9, fixed: 9, closed: 9 };
  assert.equal(statusCounts(rows, server, null, null), server);
  assert.deepEqual(statusCounts(rows, server, "question", null), { new: 1, looking: 0, fixed: 0, closed: 1 });
  assert.deepEqual(statusCounts(rows, server, "idea", "member"), { new: 1, looking: 0, fixed: 1, closed: 0 });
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
