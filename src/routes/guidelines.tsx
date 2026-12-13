import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { ChevronDown, ExternalLink, FileDown, Link2, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import bylawsPdf from "@/assets/BAGG-Bylaws.pdf.asset.json";
import handbookPdf from "@/assets/BAGG-Members-Handbook.pdf.asset.json";
import pacePdf from "@/assets/BAGG-Pace-of-Play-Guidelines.pdf.asset.json";
import { GuidelineBody, Highlighted } from "@/components/guideline-body";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { PageIntro } from "@/components/site-chrome";
import { Input } from "@/components/ui/input";
import { excerpt, GUIDE_DOCUMENTS, highlightPattern, searchGuidelines, sectionAnchor, type GuideDocumentId, type Guideline } from "@/lib/guidelines";
import { guidelinesQuery } from "@/lib/queries";

const PDFS: Record<GuideDocumentId, string> = { handbook: handbookPdf.url, bylaws: bylawsPdf.url };
const SUGGESTIONS = ["Pace of play", "Lost ball", "Tie breaker", "Max score per hole", "Scramble handicap", "Joining", "Dues", "Elections", "Grievance"];
const USGA_RULES = "https://rules.usga.org/the-rules-of-golf/";

export const Route = createFileRoute("/guidelines")({
  validateSearch: (search: Record<string, unknown>): { q?: string; doc?: string; topic?: string } => {
    const q = search["q"];
    const doc = search["doc"];
    const topic = search["topic"];
    return { ...(typeof q === "string" && q ? { q } : {}), ...(typeof doc === "string" && doc ? { doc } : {}), ...(typeof topic === "string" && topic ? { topic } : {}) };
  },
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(guidelinesQuery),
  head: () => ({
    meta: [
      { title: "Guidelines | BAGG" },
      { name: "description", content: "Search BAGG’s Members Handbook, Bylaws and pace-of-play tips, and find the official USGA Rules of Golf." },
      { property: "og:title", content: "Guidelines | BAGG" },
      { property: "og:description", content: "BAGG’s searchable handbook, bylaws and pace-of-play tips, with the official USGA Rules of Golf." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GuidelinesPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const pill = "shrink-0 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[on=true]:border-primary data-[on=true]:bg-primary data-[on=true]:text-primary-foreground";

function docLabel(id: string) {
  return GUIDE_DOCUMENTS.find((doc) => doc.id === id)?.short ?? id;
}

function GuidelinesPage() {
  const { data: sections } = useSuspenseQuery(guidelinesQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const hash = useLocation({ select: (location) => location.hash });
  const [text, setText] = useState(search.q ?? "");
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [allQuick, setAllQuick] = useState(false);

  const doc = GUIDE_DOCUMENTS.find((item) => item.id === search.doc)?.id;
  const inDocument = useMemo(() => (doc ? sections.filter((section) => section.document === doc) : sections), [sections, doc]);
  const topics = useMemo(() => [...new Set(inDocument.map((section) => section.topic).filter(Boolean))], [inDocument]);
  const topic = topics.find((item) => item === search.topic);
  const scoped = useMemo(() => (topic ? inDocument.filter((section) => section.topic === topic) : inDocument), [inDocument, topic]);

  const query = text.trim();
  const pattern = useMemo(() => highlightPattern(query), [query]);
  const found = useMemo(() => searchGuidelines(scoped, query), [scoped, query]);
  /** One quick answer per topic first, so the short list covers every area. */
  const quick = useMemo(() => {
    const byTopic = new Map<string, Guideline[]>();
    for (const section of scoped) if (section.quick_answer) byTopic.set(section.topic, [...(byTopic.get(section.topic) ?? []), section]);
    const lists = [...byTopic.values()];
    const longest = Math.max(0, ...lists.map((list) => list.length));
    return Array.from({ length: longest }, (_, round) => lists.flatMap((list) => list[round] ?? [])).flat();
  }, [scoped]);

  /** A link to one section opens it. */
  useEffect(() => {
    if (!hash) return;
    setOpen((current) => new Set(current).add(hash));
    document.getElementById(hash)?.scrollIntoView({ block: "start" });
  }, [hash]);

  function onText(value: string) {
    setText(value);
    void navigate({ to: ".", search: (prev) => { const { q: _q, ...rest } = prev; return value.trim() ? { ...rest, q: value } : rest; }, replace: true, resetScroll: false });
  }
  function toggle(id: string, isOpen: boolean) {
    setOpen((current) => {
      if (current.has(id) === isOpen) return current;
      const next = new Set(current);
      if (isOpen) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return (
    <div>
      <PageIntro eyebrow="Handbook & bylaws" title="Guidelines">
        How BAGG runs its tournaments and its club. Search for a topic, or browse the Members Handbook and the Bylaws below.
      </PageIntro>
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-10">
        <section aria-label="On-course references" className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-4">
            <h2 className="text-lg font-semibold">Pace of play</h2>
            <p className="mt-1 text-sm text-muted-foreground">Practical tips for the tee, fairway and green. Search below for the readable version.</p>
            <a href={pacePdf.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
              <FileDown className="size-4 shrink-0" aria-hidden="true" />
              Pace of Play Guidelines (PDF)
            </a>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <h2 className="text-lg font-semibold">Official Rules of Golf</h2>
            <p className="mt-1 text-sm text-muted-foreground">Read the current rules directly from the USGA. BAGG’s local exceptions remain listed below.</p>
            <a href={USGA_RULES} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
              <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
              USGA Rules of Golf
            </a>
          </div>
        </section>
        <section aria-label="Search" className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              type="search"
              aria-label="Search the guidelines"
              placeholder="Search a rule or topic, e.g. lost ball, dues, tie"
              value={text}
              onChange={(event) => onText(event.target.value)}
              className="h-14 rounded-2xl bg-card pl-12 pr-12 text-base shadow-card md:text-base [&::-webkit-search-cancel-button]:hidden"
            />
            {text ? (
              <button type="button" aria-label="Clear search" onClick={() => onText("")} className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground">
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Try:</span>
            {SUGGESTIONS.map((suggestion) => (
              <button key={suggestion} type="button" onClick={() => onText(suggestion)} className="rounded-full bg-secondary px-3 py-1 font-medium text-secondary-foreground hover:bg-accent hover:text-accent-foreground">
                {suggestion}
              </button>
            ))}
          </div>
        </section>

        <div className="space-y-2">
          <nav aria-label="Document" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            <Link from={Route.fullPath} to="." search={(prev) => { const { doc: _d, topic: _t, ...rest } = prev; return rest; }} replace resetScroll={false} activeOptions={{ exact: true, includeSearch: true }} data-on={!doc} aria-current={doc ? undefined : "page"} className={pill}>
              Both documents
            </Link>
            {GUIDE_DOCUMENTS.map((item) => (
              <Link key={item.id} from={Route.fullPath} to="." search={(prev) => { const { topic: _t, ...rest } = prev; return { ...rest, doc: item.id }; }} replace resetScroll={false} activeOptions={{ exact: true, includeSearch: true }} data-on={doc === item.id} aria-current={doc === item.id ? "page" : undefined} className={pill}>
                {item.label}
              </Link>
            ))}
          </nav>
          <nav aria-label="Topic" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            <Link from={Route.fullPath} to="." search={(prev) => { const { topic: _t, ...rest } = prev; return rest; }} replace resetScroll={false} activeOptions={{ exact: true, includeSearch: true }} data-on={!topic} aria-current={topic ? undefined : "page"} className={pill}>
              All topics
            </Link>
            {topics.map((item) => (
              <Link key={item} from={Route.fullPath} to="." search={(prev) => ({ ...prev, topic: item })} replace resetScroll={false} activeOptions={{ exact: true, includeSearch: true }} data-on={topic === item} aria-current={topic === item ? "page" : undefined} className={pill}>
                {item}
              </Link>
            ))}
          </nav>
        </div>

        {query ? (
          <section aria-label="Search results" className="space-y-3">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {found.results.length === 0
                ? `Nothing matches “${query}”${doc || topic ? " in this selection" : ""}. Try a different word, or browse the sections with the search cleared.`
                : found.partial
                  ? `No section has all of those words. Closest ${found.results.length === 1 ? "section" : `${found.results.length} sections`}:`
                  : `${found.results.length} ${found.results.length === 1 ? "section matches" : "sections match"} “${query}”, best match first.`}
            </p>
            {found.results.map(({ section }, index) => (
              <SectionRow key={section.id} section={section} pattern={pattern} result isOpen={open.has(sectionAnchor(section)) || (index === 0 && !found.partial && !open.has(`closed:${section.id}`))} onToggle={(isOpen) => { toggle(sectionAnchor(section), isOpen); toggle(`closed:${section.id}`, !isOpen); }} />
            ))}
          </section>
        ) : (
          <>
            {quick.length > 0 ? (
              <section aria-labelledby="quick-answers">
                <h2 id="quick-answers" className="text-2xl font-semibold">Quick answers</h2>
                <p className="mt-1 text-sm text-muted-foreground">The points members ask about most. Select one to read the full section.</p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {(allQuick ? quick : quick.slice(0, 6)).map((section) => (
                    <li key={section.id}>
                      <Link from={Route.fullPath} to="." search={(prev) => prev} hash={sectionAnchor(section)} className="block h-full rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary">
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{section.topic}</span>
                        <span className="mt-1 block font-display text-lg font-semibold">{section.title}</span>
                        <span className="mt-1 block text-sm text-foreground/80">{section.quick_answer}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {quick.length > 6 ? (
                  <button type="button" onClick={() => setAllQuick(!allQuick)} className="mt-3 text-sm font-medium text-primary hover:underline">
                    {allQuick ? "Show fewer quick answers" : `Show all ${quick.length} quick answers`}
                  </button>
                ) : null}
              </section>
            ) : null}

            {GUIDE_DOCUMENTS.filter((item) => scoped.some((section) => section.document === item.id)).map((item) => {
              const own = scoped.filter((section) => section.document === item.id);
              return (
                <section key={item.id} aria-labelledby={`doc-${item.id}`} className="pt-4">
                  <div className="grid gap-3 border-b border-border pb-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                    <div className="min-w-0">
                      <h2 id={`doc-${item.id}`} className="text-2xl font-semibold sm:text-3xl">{item.label}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">{item.edition} · {item.about}</p>
                    </div>
                    <a href={PDFS[item.id]} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                      <FileDown className="size-4 shrink-0" aria-hidden="true" />
                      Original {item.short} (PDF)
                    </a>
                  </div>
                  {[...new Set(own.map((section) => section.topic))].map((group) => (
                    <div key={group} className="mt-6">
                      <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{group}</h3>
                      <div className="mt-2 space-y-2">
                        {own.filter((section) => section.topic === group).map((section) => (
                          <SectionRow key={section.id} section={section} pattern={null} isOpen={open.has(sectionAnchor(section))} onToggle={(isOpen) => toggle(sectionAnchor(section), isOpen)} />
                        ))}
                      </div>
                    </div>
                  ))}
                </section>
              );
            })}
          </>
        )}

        <p className="border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">
          Handbook and bylaws text is copied from the BAGG Members Handbook (2019) and the BAGG Bylaws (Rev 1.3, approved November 13, 2025). Pace of play tips are adapted from the supplied Pace of Play Guidelines (courtesy: ST Men’s Club) and supplement, rather than replace, club and course rules. If the copied handbook or bylaws text differs from the original documents, the originals apply:{" "}
          <a href={PDFS.handbook} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">Members Handbook (PDF)</a>
          {" · "}
          <a href={PDFS.bylaws} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">Bylaws (PDF)</a>.
          The handbook's 2019 committee and member lists are left out; see the Members page for the current roster.
        </p>
      </div>
    </div>
  );
}

function SectionRow({ section, pattern, result, isOpen, onToggle }: { section: Guideline; pattern: RegExp | null; result?: boolean; isOpen: boolean; onToggle: (open: boolean) => void }) {
  const anchor = sectionAnchor(section);
  return (
    <details id={anchor} open={isOpen} onToggle={(event) => onToggle(event.currentTarget.open)} className="group scroll-mt-24 rounded-2xl border border-border bg-card open:shadow-card">
      <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-xs font-medium text-muted-foreground">
            {result ? `${docLabel(section.document)} · ` : ""}
            {section.reference}
          </span>
          <span className="mt-0.5 block font-display text-lg font-semibold"><Highlighted text={section.title} pattern={pattern} /></span>
          {result ? <span className="mt-1 block text-sm text-foreground/75 group-open:hidden"><Highlighted text={excerpt(section.body, pattern)} pattern={pattern} /></span> : null}
        </span>
        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t border-border px-4 pb-4 pt-4">
        <GuidelineBody body={section.body} pattern={pattern} />
        <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>{GUIDE_DOCUMENTS.find((doc) => doc.id === section.document)?.label} · {section.reference}</span>
          <Link from={Route.fullPath} to="." search={{}} hash={anchor} className="flex items-center gap-1 font-medium text-primary hover:underline">
            <Link2 className="size-3.5" aria-hidden="true" />
            Link to this section
          </Link>
        </p>
      </div>
    </details>
  );
}
