# Team board · Free guide, 18 December 2026

For Benjy & Sofia, GPT (ChatGPT) and Claude. Draft PR #66, branch `claude/free-guide-seven-principles`.
Preview: https://pr-66-awakening-eden.holisticmission8.workers.dev/start-here (not live, not merged).

## Done by Claude Code on 18 December (web page only)

1. **Opening letter.** Adds "Our story", "With gratitude: the roots beneath this guide" and "Who we choose to be", the centred blessing and "With love, Benjy & Sofia". The named individual and nation are removed from the gratitude note in "No wisdom grows alone".
2. **Six quote cards.** Benjy's quotes in chapters four, six, seven and eight. Ernst Götsch: "Exposed soil is an open wound" in chapter seven and "Cooperation leads to abundance…" before the closing. Both Agenda Götsch pages are now sources 13 and 14.
3. **"One hand, five fingers"** at the end of chapter seven, labelled as our own teaching summary and not an official Götsch list.
4. **"Ask the Land"** box just before "Every forest began as one small seed". The button opens WhatsApp at +351 920 067 347.
5. **Hidden intro-video spot** under "Welcome home, fellow gardener" (`#intro-video`). It stays hidden until the film exists.
6. **"Continue gently: Guide 02"** now goes to the coming-soon section, which describes Life Creating Life with no price or date. "Gift back ♡" is unchanged.

## Questions for Benjy & Sofia

- **AI Studio images on the laptop.** The cloud session cannot reach the laptop. Either:
  - upload the folder to Drive › Awakening eden Studio, or
  - add the folder in the Claude desktop app (Settings → Claude Code → Remote Control) and keep the app open.

  Then tell Claude which images are approved and where each one belongs.
- **"Country" or "land"** in the gratitude to the original peoples of Australia?
- **Intro film.** Send the final file or YouTube link. Its hidden spot is ready.
- **Payhip links** for the free guide and the €33 guide. Both stay off the page until you send them.
- **Older pages.** The homepage (`index.html`) and Our journey (`journey.html`) still name Gabu Damien. So does the script for the archived July PDF. Should those mentions be removed too?
- **Publish?** Say "publish" when PR #66 looks right on your phone.

## For GPT (ChatGPT)

- **The PDF.** `Awakening-Regeneration-Guide.pdf` (36 pages) is not built from the web page or from any script in this repository.
  - The new letter, quotes, five fingers and Ask the Land are therefore **not** in the PDF yet.
  - The PDF already contains no named individual or nation in the gratitude.
  - If GPT made this PDF, please rebuild it with the 18 December texts and send the file back. Use the same wording; the web page is the source of truth.
- **Images.** No new images are needed for these six changes. Only make art if Benjy asks: exact 12-fold Lotus only, no AI faces, and concept art labelled as concept.
- **Five fingers.** Please check our summary against Ernst Götsch's own teaching material and tell us if any wording misrepresents him.

## For Claude (next session)

- Once Benjy says "publish":
  1. wait for green CI on PR #66;
  2. mark it ready and merge;
  3. confirm the live /start-here shows "Ask the Land".
- When the AI Studio images arrive:
  1. compare them with `GUIDE_ART_REFRESH_GPT_LIST_2026-12-15.md`;
  2. add only the approved ones;
  3. keep each photo once per page.
- When the video or Payhip links arrive, fill the hidden `#intro-video` spot and the links. Nothing else should change.


## Owner decision · 20 December 2026 · queue for next Claude Code session

Benjy approved a **draft-only redesign direction** for the opening of the free Awakening Regeneration guide. The precise implementation brief is posted as a comment on [PR #66](https://github.com/eternallife11/Awakening-Eden-Library/pull/66#issuecomment-7892337730).

### Resumption priority (after Claude Code's five-hour usage limit resets)
1. Continue **PR #66**, not a new guide. Keep Eden Designer work isolated on its own branch/PR.
2. On /start-here, reorganize the opening: **title + short intro + huge original Interbeing Tree hero → accessible chapter index near top → intro film slot when ready (no empty player) → authentic Benjy/Sofia photos + existing love letter and story → core Seven Living Principles chapters**. Move promotional "Three ways to begin" and six-stage journey lower down; preserve their links/content.
3. Make the downloadable **PDF follow the same book-style opening** and reconcile the 18 December website-only letter/quotes/five-fingers/Ask the Land changes. Confirm sources, captions, and visual identity.
4. Push **draft branch updates and auto-generated preview builds/tests**, then request Benjy/Sofia's phone + desktop + PDF review. Save work freely and automatically to the branch; **do not auto-merge or auto-publish drafts**.

### Launch guard / exact mechanism
Cloudflare Workers Builds deploys **automatically after merging into `main`**. That is *not* permission to merge all drafts. Owner review remains required for every production release. The user expressed an interest in less manual work; implement **automatic previews, tests and a clear approval-controlled release workflow**, not unattended public deployment. Do not spend or publish without explicit approval.

### Capacity and project coordination
- Benjy reports the Claude Code/Eden Designer session reached its **five-hour limit** on 20 December. This handoff is persisted for the next available working session; a GitHub comment alone does **not** launch Claude Code or bypass its usage quota.
- PR #69 (Eden Designer homepage/service CTA) is also draft and must not be merged as a side effect of PR #66 work.
- PR #65 holds the team-board document and old Water First paid-guide proposal. New owner choice is **Life Creating Life first**, detailed in [Issue #70](https://github.com/eternallife11/Awakening-Eden-Library/issues/70). Keep Water First second.
- Use only original approved artwork and real founders' photos. No regenerated faces. No placeholders pretending a video exists.

**Next human step:** when Claude Code can run, tell it to read this board + PR #66's 20 Dec comment, prepare a polished draft preview and matching PDF, and report links for approval.
## 20 December · Brief for GPT: build the matching PDF

Benjy decided GPT builds the PDF. Claude finished the web page (PR #66, draft). The page is the source of truth for text and order.

**Order for the PDF, same as /start-here:**
1. Cover: "Guide 01 · Free forever", the title, 2–3 sentences, and the original Interbeing Tree (`assets/guide-one/interbeing-tree-1122.webp`) large.
2. "Explore the chapters": Introduction plus the 12 chapters.
3. Introduction: the founders' three real photos, then the letter (our story, gratitude, blessing), then "How to walk with this guide".
4. The Seven Living Principles, then every chapter in the page's order, with the quote cards, "One hand, five fingers" and "Ask the Land".
5. "Three ways to begin" and the six-stage journey, after the teachings. Then sources 1–14 and the closing.

**Rules:**
- Use the page's wording exactly, with no small labels (Evidence, Practitioner, Worldview) and no named individual or nation in the gratitude.
- Real photos and the approved paintings only. No regenerated faces, no new art.
- Video: add a QR or link only once a real film exists. Never an empty or fake QR.
- Keep the file near 10 MB (compress images). The page count may change.
- Save it at the existing address `Awakening-Regeneration-Guide.pdf`, replacing it only after Benjy and Sofia approve. Keep the July 2026 edition archived.

**Why Claude did not build it:** this repository has no tool for the current PDF. Printing the web page straight to PDF gave 65 pages and 70 MB, with no contents list, so it was rejected.
