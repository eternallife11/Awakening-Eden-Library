# Knowledge extraction plan · from the best sources into Eden Designer and the guides (v0.1, 15 Dec 2026)

## The idea in one line

Every piece of advice the designer gives should trace back to **a source, an evidence label, a climate and a soil**, and
should have been **checked by Benjy against the land**.

## The pipeline

```
Source (register 02) ──► Extraction card ──► Benjy's review ──► Designer data + guides ──► Field record ──► back to the card
```

1. **Source.** Listed in [02](02_SOURCE_REGISTER_MEDITERRANEAN_2026-12.md) with tier, link and status.
2. **Extraction card.** One card per practice or claim, in our own words. Fields:

   | Field | Example |
   |---|---|
   | `id` | `cover.winter.oats-vetch-timing` |
   | `claim` (plain language) | Oats with vetch or yellow lupin, sown about October, as an autumn–winter forage and cover |
   | `evidence` | Established · Practitioner Observation · Context dependent · Emerging Hypothesis · Traditional · Worldview |
   | `climate` | Köppen codes or family (e.g. `Csa, Csb`) |
   | `soil` | pH class, texture, drainage |
   | `source` + page/section | INIAV forage mixtures, p. x |
   | `conflicts` | Where strong sources disagree, both sides, briefly |
   | `designer_target` | `seedMixes.js › benjy_winter_mix` or `tips.en.json › …` |
   | `status` | draft → reviewed by Benjy → in designer → field-checked |

   Cards live in `docs/awakening-eden/knowledge/eden-designer/cards/` (one Markdown file per topic, a table of cards).
3. **Review.** Benjy marks each card *keep*, *adapt (how)*, or *drop*. Anything that contradicts his field experience gets a
   note, not a silent edit.
4. **Into the designer.** Reviewed cards become data: `seedMixes.js`, `climateProfiles.js`, `foundations.js`,
   `plantPacks/*`, `knowledge/garden/tips/*.json`, `learningResources.js`. Each entry keeps its `sources` ids and evidence label,
   so the designer can show "why" and "how sure".
5. **Into the guides.** The same cards feed the free guide, the 10-metre row paid guide, the workbook and course scripts. One
   source of truth, many outputs.
6. **Field record.** Sowing date, mix, germination, biomass, what failed. These go back on the card and, over the seasons,
   become Awakening Eden's own Mediterranean evidence.

## Rules

- **Our own words.** Paraphrase and cite; quote at most a sentence when the wording matters. Never paste chapters from books.
- **Check licences** before bundling anything (images, tables, datasets) into the designer. Links are always fine.
- **Climate first.** Mark tropical or humid-climate content as such; adapt timing to winter-rain climates before it reaches a
  Mediterranean user.
- **Numbers carry ranges and a label.** Rates and yields are planning ranges, never promises.
- **Truth over comfort.** Example from this pass: gypsum does not fix acid soil; lime does, after a test. Correct it everywhere.

## Order of work

| Phase | Topic | Sources first | Output | Size |
|---|---|---|---|---|
| **1 (now → mid-January)** | Seed mixes and soil | INIAV manual §4.5 and forage mixtures; SARE; EU CAP biodiverse pastures; Biolivar; GRDC/DPI legume guides; Chen (radish); Fertiprado's catalogue | Verify every rate marked `verify` in `seedMixes.js`; add Portuguese supplier mixes; seed-mix chapter for the row guide | ~40 cards |
| **1** | Climate and place | Beck 2023; Open-Meteo; IPMA normals | The "Where is your land?" start (designer doc 38) | build |
| **2 (January → February)** | Water retention | NWRM catalogue A01–A10; FAO water harvesting; WOCAT; Lancaster; Yeomans/Regrarians; Drive drainage guide | Water cards for the Water journey and the free guide's water exercise | ~30 cards |
| **2** | Syntropic Mediterranean | Agenda Götsch (Freixo do Meio, La Loma Viva, articles); Coimbra and IPB theses; Terra Sintrópica; Drive syntropic guidebooks | Row strata, species roles, pruning calendar for Csa/Csb; checks against the designer's row builder | ~40 cards |
| **3 (spring)** | Agroforestry systems | AGFORWARD leaflets; AFINET PT factsheets; AgroForAdapt | Templates for olive/almond/vine with crops, silvopasture | ~25 cards |
| **3** | Fire, law, natives | AGIF/ICNF rules; APA; native seed sources | Fire-aware layout rules; legal checks; native support species | ~20 cards |
| **ongoing** | Your Drive library and the teacher books | Mollison, Morrow, Holmgren, Götsch, Shepard, Crawford, Jacke & Toensmeier, Masters, Jones, Ingham… | Principles and methods, labelled by evidence type | continuous |

## Who does what

- **Claude:** reads sources, drafts cards with citations, turns reviewed cards into designer data and tests, keeps the register current.
- **Benjy:** reviews cards, adds his field knowledge and records, decides what Eden recommends.
- **Sofia:** voice and tone of anything a reader sees; the Heart side of the guides.

## Done when

- Every seed mix, amendment and climate rule in the designer names its sources and evidence label (true now for the new ones).
- No rate is marked `verify`.
- A person anywhere can enter their place and get honest, climate-matched guidance, or a clear "not yet for your climate".
