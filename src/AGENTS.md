# Content rules

- Handbook and bylaws text lives in `guidelines` rows (one per section, public read, organizer write), not in code; the body uses the plain-text layout parsed by `parseBody` (`## `, `- `, `1.`, `a | b`), and search ranking, synonyms and excerpts live in `src/lib/guidelines.ts` with tests in `src/test/guidelines.test.ts`. Source PDFs are CDN assets under `src/assets`; supplemental pace tips stay in `guidelines`, separate from original rules, with an official USGA link on the page.
