import { describe, expect, it } from "vitest";

import { excerpt, highlightPattern, parseBody, queryTerms, searchGuidelines, sectionAnchor } from "@/lib/guidelines";

const section = (title: string, body: string, keywords = "") => ({ title, body, keywords, quick_answer: "", reference: "", topic: "" });

const SECTIONS = [
  section("Lost ball or ball hit out of bounds", "The player gets two penalty strokes when using this relief option.", "lost ball out of bounds ob white stakes"),
  section("Tie breakers", "Best score for the last nine holes, then last six, last three and finally the 18th hole.", "tie tied tiebreak playoff"),
  section("New membership requirements", "Must pay a one time club initiation fee of $200.", "join joining new member"),
  section("Dues", "All membership fees and dues shall be established by the BC.", "dues fees annual fee"),
  section("Scramble", "Take 35% of the lower handicap and add it to 15% of the higher handicap.", "scramble two man team handicap"),
  section("Pace of play", "A maximum of 3 minutes are allowed to look for a lost ball.", "slow play marshal"),
];
const titles = (query: string) => searchGuidelines(SECTIONS, query).results.map((result) => result.section.title);

describe("guideline search", () => {
  it("finds the out of bounds rule from the abbreviation OB", () => {
    expect(titles("OB")[0]).toBe("Lost ball or ball hit out of bounds");
  });

  it("ignores filler words in a question", () => {
    expect(queryTerms("how do I join?").map((term) => term.word)).toEqual(["join"]);
    expect(titles("how do I join?")[0]).toBe("New membership requirements");
  });

  it("understands everyday words for the documents' terms", () => {
    expect(titles("what does it cost")).toContain("Dues");
    expect(titles("playoff")[0]).toBe("Tie breakers");
  });

  it("matches while the member is still typing a word", () => {
    expect(titles("scram")).toEqual(["Scramble"]);
  });

  it("does not match a different word that merely starts the same in the text", () => {
    const purposes = section("Purposes", "Foster a closer bond for their joint and mutual benefit.");
    expect(searchGuidelines([purposes], "join").results).toEqual([]);
  });

  it("ranks a title match above a mention in the text", () => {
    expect(titles("lost ball")).toEqual(["Lost ball or ball hit out of bounds", "Pace of play"]);
  });

  it("requires every typed word, and falls back to the closest sections when none has them all", () => {
    expect(searchGuidelines(SECTIONS, "scramble handicap")).toMatchObject({ partial: false, results: [{ section: { title: "Scramble" } }] });
    const fallback = searchGuidelines(SECTIONS, "scramble elections");
    expect(fallback.partial).toBe(true);
    expect(fallback.results.map((result) => result.section.title)).toEqual(["Scramble"]);
  });

  it("returns nothing for words that appear nowhere", () => {
    expect(searchGuidelines(SECTIONS, "xyzzy")).toEqual({ results: [], partial: false });
    expect(searchGuidelines(SECTIONS, "   ")).toEqual({ results: [], partial: false });
  });

  it("marks the typed word and cuts an excerpt around it", () => {
    const pattern = highlightPattern("penalty");
    expect("two penalty strokes".match(pattern ?? /x/)?.[0]).toBe("penalty");
    const long = `${"Filler words here. ".repeat(30)}The penalty is two strokes. ${"More filler. ".repeat(30)}`;
    const cut = excerpt(long, pattern, 120);
    expect(cut).toContain("penalty");
    expect(cut.startsWith("… ")).toBe(true);
    expect(cut.length).toBeLessThan(140);
  });
});

describe("guideline text layout", () => {
  it("separates headings, paragraphs, lists and tables", () => {
    const blocks = parseBody("Intro line\ncontinues here.\n\n## Handicaps\n- First\n- Second\n\n1. One\n1.1. Sub\n\nHoles | Points\nNet Par | 0\nNet Birdie | 2\n\nA ball may be lifted.");
    expect(blocks).toEqual([
      { type: "paragraph", text: "Intro line continues here." },
      { type: "heading", text: "Handicaps" },
      { type: "list", items: [{ label: "•", text: "First", depth: 0 }, { label: "•", text: "Second", depth: 0 }] },
      { type: "list", items: [{ label: "1.", text: "One", depth: 0 }, { label: "1.1.", text: "Sub", depth: 1 }] },
      { type: "table", head: ["Holes", "Points"], rows: [["Net Par", "0"], ["Net Birdie", "2"]] },
      { type: "paragraph", text: "A ball may be lifted." },
    ]);
  });

  it("keeps empty table cells", () => {
    expect(parseBody("Benefit | Member | Alumni\nVoting Rights | ✓ |")).toEqual([{ type: "table", head: ["Benefit", "Member", "Alumni"], rows: [["Voting Rights", "✓", ""]] }]);
  });

  it("builds a link id from the document and title", () => {
    expect(sectionAnchor({ document: "handbook", title: "Winter rules (preferred lies)" })).toBe("handbook-winter-rules-preferred-lies");
  });
});
