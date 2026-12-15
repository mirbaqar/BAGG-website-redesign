# Content rules

- Most Improved Player lives in `mip_standings` (season, name, start and end index; public read, organizer write) and shows on Standings under `view=mip`; factor, ranking and ties are derived in `src/lib/mip.ts` (tests in `src/test/mip.test.ts`), never stored, so edits cannot disagree with the formula. Rows are filtered to the roster when a report is loaded, keeping past seasons stable as the roster changes.

- Handbook and bylaws text lives in `guidelines` rows (one per section, public read, organizer write), not in code; the body uses the plain-text layout parsed by `parseBody` (`## `, `- `, `1.`, `a | b`), and search ranking, synonyms and excerpts live in `src/lib/guidelines.ts` with tests in `src/test/guidelines.test.ts`. Source PDFs are CDN assets under `src/assets`; supplemental pace tips stay in `guidelines`, separate from original rules, with an official USGA link on the page.
- Member photos live in `members.photo` and follow the media rule: organizer uploads are scaled down by the image field's `maxSize`, and photos supplied in chat are CDN assets under `src/assets/members`, so 60+ small portraits stay quick to load.
