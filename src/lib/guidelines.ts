import type { Tables } from "@/integrations/supabase/types";

export type Guideline = Tables<"guidelines">;

export const GUIDE_DOCUMENTS = [
  { id: "handbook", label: "Members Handbook", short: "Handbook", edition: "2019 edition", about: "How tournaments run, game formats, local rules and scoring." },
  { id: "bylaws", label: "Club Bylaws", short: "Bylaws", edition: "Rev 1.3 · November 2025", about: "Membership, dues, elections, committees and conduct." },
] as const;
export type GuideDocumentId = (typeof GUIDE_DOCUMENTS)[number]["id"];

/** Stable id used for links to one section. */
export function sectionAnchor(section: Pick<Guideline, "document" | "title">): string {
  return `${section.document}-${section.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}

/* ---------- Text layout: paragraphs, lists, tables ---------- */

export type Block =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: { label: string; text: string; depth: number }[] }
  | { type: "table"; head: string[]; rows: string[][] };

const NUMBERED = /^((?:\d+(?:\.\d+)*)|[A-Z])\.\s+(.*)$/;

/** Turns stored text into blocks: "## " headings, "- " bullets, "1." numbered lines, "a | b" table rows. */
export function parseBody(body: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of body.split("\n")) {
    const line = raw.trim();
    const last = blocks[blocks.length - 1];
    if (!line) {
      if (last?.type !== "paragraph" || last.text) blocks.push({ type: "paragraph", text: "" });
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push({ type: "heading", text: line.slice(3).trim() });
      continue;
    }
    if (line.includes(" | ") || line.endsWith(" |")) {
      const cells = line.split("|").map((cell) => cell.trim());
      if (last?.type === "table") last.rows.push(cells);
      else blocks.push({ type: "table", head: cells, rows: [] });
      continue;
    }
    const numbered = NUMBERED.exec(line);
    const item = line.startsWith("- ")
      ? { label: "•", text: line.slice(2).trim(), depth: 0 }
      : numbered
        ? { label: `${numbered[1] ?? ""}.`, text: numbered[2] ?? "", depth: (numbered[1] ?? "").includes(".") ? 1 : 0 }
        : null;
    if (item) {
      if (last?.type === "list") last.items.push(item);
      else blocks.push({ type: "list", items: [item] });
      continue;
    }
    if (last?.type === "paragraph" && last.text) last.text += ` ${line}`;
    else blocks.push({ type: "paragraph", text: line });
  }
  return blocks.filter((block) => block.type !== "paragraph" || block.text);
}

/** The text as one line, for search and excerpts. */
export function plainText(body: string): string {
  return body.replace(/^## /gm, "").replace(/^- /gm, "").replace(/\s*\|\s*/g, " · ").replace(/\s+/g, " ").trim();
}

/* ---------- Search ---------- */

const STOP_WORDS = new Set("a an and are as at be by can do does for from how i if in is it me my of on or our the to we what when where which who why will with you your about there this that am get have has should much many".split(" "));

/** Everyday words members type, grouped with the words the documents use. */
const SYNONYM_GROUPS = [
  ["ob", "bounds"],
  ["dq", "disqualification", "disqualified"],
  ["fee", "dues", "cost", "price", "pay", "payment"],
  ["join", "applicant", "initiation"],
  ["vote", "ballot", "election"],
  ["tie", "tiebreak", "tiebreaker", "playoff"],
  ["rangefinder", "laser", "gps"],
  ["complaint", "grievance", "dispute", "protest"],
  ["quit", "leave", "withdraw", "withdrawal"],
  ["expel", "expulsion", "kicked"],
  ["slow", "pace"],
  ["max", "maximum", "esc"],
  ["index", "handicap", "ghin"],
  ["money", "finance", "financial", "funds", "budget"],
  ["suspend", "suspension", "discipline", "disciplinary"],
  ["winter", "preferred"],
  ["refund", "refundable"],
  ["gimme", "gimmie", "conceded"],
].map((group) => group.map(stem));

function stem(word: string): string {
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 5 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("ed")) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

function words(text: string): string[] {
  return text.toLowerCase().replace(/[’']/g, "").split(/[^a-z0-9%$]+/).filter(Boolean).map(stem);
}

export interface QueryTerm {
  /** What the member typed (stemmed). */
  word: string;
  /** Related words from the documents. */
  related: string[];
}

export function queryTerms(query: string): QueryTerm[] {
  const all = words(query);
  const meaningful = all.filter((word) => !STOP_WORDS.has(word));
  const chosen = meaningful.length > 0 ? meaningful : all;
  return [...new Set(chosen)].map((word) => ({
    word,
    related: [...new Set(SYNONYM_GROUPS.filter((group) => group.includes(word)).flat())].filter((other) => other !== word),
  }));
}

/** Whole-word match scores 1; in headline fields a longer word starting with what was typed scores a little less. */
function wordMatch(candidate: string, typed: string, allowPartial: boolean): number {
  if (candidate === typed) return 1;
  return allowPartial && typed.length >= 3 && candidate.startsWith(typed) ? 0.7 : 0;
}

const FIELD_WEIGHTS = [["title", 8], ["keywords", 6], ["quick_answer", 3], ["reference", 3], ["topic", 3], ["body", 2]] as const;

function termScore(fields: Record<string, string[]>, term: QueryTerm): number {
  let best = 0;
  for (const [field, weight] of FIELD_WEIGHTS) {
    const list = fields[field] ?? [];
    let direct = 0;
    let related = 0;
    let hits = 0;
    // Part-typed and related words count only in the headline fields, so long texts don't match by accident ("join" vs "joint").
    const headline = field !== "body";
    for (const candidate of list) {
      const match = wordMatch(candidate, term.word, headline);
      if (match > 0) hits += 1;
      direct = Math.max(direct, match);
      if (headline && term.related.includes(candidate)) related = 0.6;
    }
    const strength = Math.max(direct, related);
    if (strength > 0) best = Math.max(best, weight * strength + Math.min(hits, 3) * 0.5);
  }
  return best;
}

export interface SearchResult<T> {
  section: T;
  score: number;
}

type Searchable = Pick<Guideline, "title" | "keywords" | "quick_answer" | "reference" | "topic" | "body">;

/**
 * Ranks sections for what a member typed. Sections matching every word come first;
 * when none does, the closest partial matches are returned and `partial` is true.
 */
export function searchGuidelines<T extends Searchable>(sections: T[], query: string): { results: SearchResult<T>[]; partial: boolean } {
  const terms = queryTerms(query);
  if (terms.length === 0) return { results: [], partial: false };
  const phrase = words(query).join(" ");
  const scored = sections.map((section) => {
    const fields: Record<string, string[]> = {};
    for (const [field] of FIELD_WEIGHTS) fields[field] = words(section[field]);
    const scores = terms.map((term) => termScore(fields, term));
    const matched = scores.filter((value) => value > 0).length;
    let score = scores.reduce((sum, value) => sum + value, 0);
    if (terms.length > 1 && matched === terms.length) {
      if ((fields["title"] ?? []).join(" ").includes(phrase)) score += 6;
      else if ((fields["keywords"] ?? []).join(" ").includes(phrase) || (fields["body"] ?? []).join(" ").includes(phrase)) score += 3;
    }
    return { section, score, matched };
  });
  const full = scored.filter((entry) => entry.matched === terms.length);
  const pool = full.length > 0 ? full : scored.filter((entry) => entry.matched > 0);
  pool.sort((a, b) => b.matched - a.matched || b.score - a.score);
  return { results: pool.map(({ section, score }) => ({ section, score })), partial: full.length === 0 && pool.length > 0 };
}

/** Pattern that marks the typed words (and related words) inside displayed text. */
export function highlightPattern(query: string): RegExp | null {
  const parts = queryTerms(query).flatMap((term) => [term.word, ...term.related]).filter((word) => /^[a-z0-9]+$/.test(word));
  if (parts.length === 0) return null;
  const alternatives = [...new Set(parts)].sort((a, b) => b.length - a.length).map((word) => (word.length >= 3 ? `${word}[a-z0-9]*` : word));
  return new RegExp(`\\b(?:${alternatives.join("|")})\\b`, "gi");
}

/** A short excerpt around the first place the typed words appear. */
export function excerpt(body: string, pattern: RegExp | null, length = 200): string {
  const text = plainText(body);
  if (text.length <= length) return text;
  const at = pattern ? text.search(new RegExp(pattern.source, "i")) : -1;
  const start = at < 0 ? 0 : Math.max(0, text.lastIndexOf(" ", Math.max(0, at - 60)) + 1);
  const end = Math.min(text.length, start + length);
  const cut = end < text.length ? text.lastIndexOf(" ", end) : end;
  return `${start > 0 ? "… " : ""}${text.slice(start, cut > start ? cut : end)}${end < text.length ? " …" : ""}`;
}
