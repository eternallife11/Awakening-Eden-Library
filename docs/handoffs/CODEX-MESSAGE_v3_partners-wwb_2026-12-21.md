# Codex · v3 · /partners (#73) + /work-with-benjy · 21 Dec 2026, 22:15
From Benjy. This adds to `CODEX-HANDOFF_Partners-and-Work-with-Benjy_2026-12-21.md` (v2) on this branch. Where they differ, v3 wins.
Rules unchanged: draft PRs only, nothing merged or published without Benjy and Sofia's yes, no inline JS (CSP), no third-party embeds, no paid-guide material, owners of the family quinta never named, don't contact Nuno.

## 1 · Principle: people don't click
The strongest story must be **visible while scrolling**. Remove any `<details>`, accordions or "See more…" around the family quinta story and the films. Collapsible is OK only for the FAQ.

## 2 · NEW section: the family quinta journey (both pages)
Title: **A Family Quinta, Coming Back to Life** · *Central Portugal, near Pedrógão Grande* · label **Work in progress**
Four big steps, full width on mobile, images large and uncropped where possible, 1–2 short caption lines under each image:
1. **The land** · `assets/partners/family-quinta_drone-first-swales-and-pond-*`: *A bare, eroding slope. Winter rain was washing the soil away.*
2. **Slowing the water** · `family-quinta_digger-biomass-trench` + `family-quinta_biomass-trench-stumps`: *We dug swales on contour and filled biomass trenches with wood and stumps: a sponge in the soil.*
3. **What the first rains showed us** · `family-quinta_after-swales-slope` + `family-quinta_after-swales-wet-ground`: *After the first winter rains, water still races along the compacted machine tracks. The land shows us exactly where it needs help next.* (Never caption these as "water held" or "soaking in".)
4. **Next step** · `family-quinta_tractor-trenches` (+ optional `family-quinta_acacia-biomass-trench`): *Deep rip lines on contour with a subsoiler, opening the compacted areas, then seeding.* Last line: *Observe → Adapt. We'll share every step.*
Then the **vision**: Regenerating Portugal painting, labelled **"Vision · illustrative, ~3 years"**. Do **not** use any version or frame that shows "Around 3 months / Around 1 year" labels. If no clean version exists, leave a slot and say so.

## 3 · Films (both pages, visible, same component)
**Films from the land**: *Regenerating Portugal* first (Vision · ~3 years; poster without the 3-months/1-year labels), then directly after it:
1. *Melides · Regenerative terraces* (Real)
2. *Mini-swales and living companions*
3. *Mulch, the skin of the earth*
4. *From compacted clay to living soil*
Use the existing files in `assets/video/` from #74 (720p MP4, posters, read-along transcripts, VideoObject schema, `preload="none"`, no autoplay with sound, captions). Mobile: one film per row, big poster + play button + one-line caption. Desktop: 2×2 grid after the Regenerating Portugal film. End with *More films and lessons in the Living Library →*. iPhone playback depends on #75; note it and test after #75 merges.

## 4 · Page order
**/partners:** hero (collage) → two first steps (€150 / €111 + intro call, need more, help-first, hourly) → **family quinta journey + vision** → gallery (Melides, Tomar, Oliveira, woody biomass trenches, Regen Waves) → outcomes strip → **films** → teaching boards → FAQ → agents (#agents) → wider collaborations → close.
**/work-with-benjy** (separate PR after #63/#71/#69): hero → choose your journey → **family quinta journey + vision** → What we help you grow → **films (same order as above)** → rest as is. Plus the price alignment from v2 section 4.

## 5 · Three fixes from the #73 review
1. Film poster: replace the Regenerating Portugal frame that shows "Around 3 months / Around 1 year".
2. Outcome strip: put each pair's caption directly under its own photos, so a pair never reads as belonging to the next heading.
3. Mobile sticky WhatsApp button overlaps the trust line: offset it, or show it only after the first scroll.

## 6 · Keep from v2 (already done in #73, don't lose it)
Prices (€150 within ~1 h drive + fuel and travel · €111 75 min introductory winter price · focused design €250–650 depending on size and scope · masterplans from €1,500 · hourly €45–55 design / €25–35 land work and coordination) · free 15–30 min intro call by WhatsApp with prefilled text · "Refer a landowner" → #agents · EN + PT copy buttons · `?ref=` · A4 PDF + square image with QR · GDPR line · official ICNF/APA links only · Melides = Espaço Amba (not Moinhos) · Tomar = Quinta do Gorgolão · Oliveira do Hospital arches · Regen Waves credit and thank-you · melides-mulched-terraces.jpg not used · Luísa & Sim concept stays out (pending) · boards 10 and 12 retired (#76) · AGENTS.md price line updated.

## 7 · Deliver
Update draft #73 + phone and desktop screenshots of the journey and films sections + a short list of anything you couldn't do. Stop for Benjy and Sofia's yes. Merge order when approved: #75 → #72 → #73 → #76, then the Work with Benjy PR.

## Still open from Benjy
Tomar heavy-mulch photo · Regen Waves link · Luísa & Sim permission · "Espaço Amba" spelling · Portuguese wording check · clean Regenerating Portugal painting (~3 years labels).
