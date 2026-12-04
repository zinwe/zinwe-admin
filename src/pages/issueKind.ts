// Pure helpers for the Issues inbox (HOME-01): kinds and the details line. No imports of runtime code, so
// tests/issueKind.test.mjs can load this file directly with node.
import type { IssueKind } from "../lib/api";

export const KINDS: [IssueKind, string][] = [
  ["problem", "Problems"],
  ["question", "Questions"],
  ["idea", "Feature requests"],
];

/** The chip on a row: none for a problem. */
export const KIND_CHIP: Partial<Record<IssueKind, string>> = { question: "Question", idea: "Feature request" };

/** Older servers send no kind: those are all problems. An unknown value counts as a problem too. */
export const kindOf = (row: { kind?: string }): IssueKind =>
  row.kind === "question" || row.kind === "idea" ? row.kind : "problem";

/** "Zinwe 1.6.0 · Chrome 131 · Windows 11 · 1366x768 window" from what the app or browser sent. */
export function contextLine(c: Record<string, string>): string {
  return [
    c.agent_version ? `Zinwe ${c.agent_version}` : "",
    c.browser,
    c.platform,
    c.viewport ? `${c.viewport} window` : "",
    c.screen ? `${c.screen} screen` : "",
    c.language,
    c.timezone,
    c.online === "no" ? "offline" : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
