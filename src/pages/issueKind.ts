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

/** The ?kind= value, or null when it is missing or unknown. */
export const parseKind = (raw: string | null): IssueKind | null =>
  KINDS.some(([k]) => k === raw) ? (raw as IssueKind) : null;

type Filterable = { kind?: string; source?: string; status: string };
/** An older server sends no source: those are owner reports. */
const srcOf = (r: { source?: string }) => r.source ?? "owner";

/** Rows left by the Kind and From filters (status not applied). An older server ignores ?source=, so filter here too. */
export const byKindSource = <T extends Filterable>(rows: T[], kind: IssueKind | null, source: string | null): T[] =>
  rows.filter((r) => (!kind || kindOf(r) === kind) && (!source || srcOf(r) === source));

/** The visible rows: Kind, From and the status chip ("open" = new + looking, "all" = everything). */
export const filterRows = <T extends Filterable>(rows: T[], f: { kind: IssueKind | null; source: string | null; status: string }): T[] =>
  byKindSource(rows, f.kind, f.source).filter((r) =>
    f.status === "all" ? true : f.status === "open" ? r.status === "new" || r.status === "looking" : r.status === f.status,
  );

/** Status counts for the chips: the server's own when no kind is picked (it follows ?source=), else worked out from the rows. */
export function statusCounts<T extends Filterable>(
  rows: T[],
  server: Record<string, number>,
  kind: IssueKind | null,
  source: string | null,
): Record<string, number> {
  if (!kind) return server;
  const c: Record<string, number> = { new: 0, looking: 0, fixed: 0, closed: 0 };
  for (const r of byKindSource(rows, kind, source)) c[r.status] = (c[r.status] ?? 0) + 1;
  return c;
}
