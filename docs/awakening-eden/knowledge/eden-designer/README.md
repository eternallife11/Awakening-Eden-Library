# Eden Designer knowledge · what is in, where it lives, and the plan

Started 15 Dec 2026 from Benjy's request: research the best Mediterranean syntropic, agroforestry, regenerative and
water-retention sources; put them in this repository and in Eden Designer's resources; plan how to extract all the
knowledge; add seed mixes for different soils and purposes; let people start by choosing climate and zone, or typing
exactly where they live; check what is already in.

| File | What it is |
|---|---|
| [01_WHAT_IS_ALREADY_IN_2026-12-15.md](01_WHAT_IS_ALREADY_IN_2026-12-15.md) | Audit of the designer and this site: seed mixes, daikon, lime and gypsum, climate and location, sources |
| [02_SOURCE_REGISTER_MEDITERRANEAN_2026-12.md](02_SOURCE_REGISTER_MEDITERRANEAN_2026-12.md) | The sources to learn from, by topic and tier, with links and what to take from each |
| [03_KNOWLEDGE_EXTRACTION_PLAN_2026-12.md](03_KNOWLEDGE_EXTRACTION_PLAN_2026-12.md) | How knowledge moves from a source into the designer and the guides, in what order, who checks it |
| [04_SEED_MIXES_AND_SOIL_AMENDMENTS_v0.1.md](04_SEED_MIXES_AND_SOIL_AMENDMENTS_v0.1.md) | The seed mixes (Benjy's winter mix with vetch, plus common regenerative mixtures) and soil amendments in plain language |
| [05_SEED_SUPPLIERS_2026-12.md](05_SEED_SUPPLIERS_2026-12.md) | Organic and regenerative seed suppliers, Portugal first, with buying notes |

**Where the designer data lives** (repository `eternallife11/eden-designer`, branch `claude/affectionate-rubin-ehhiai`,
built on `claude/living-design`, the source of the 11 Dec test build):

- `frontend/src/data/seedMixes.js`: mixes, amendments, field checks, `recommendSeedMixes()`, sources
- `frontend/src/data/climateProfiles.js`: Köppen classifier, climate families, `summariseClimate()`
- `frontend/src/data/learningResources.js`: five new verified source links on the learning shelf
- `frontend/src/data/seedSuppliers.js`: the seed suppliers, nearest first
- `frontend/src/pages/PlaceStart.jsx` (route `/place`): the "Where is your land?" start, built; spec in `docs/38_CLIMATE_AND_PLACE_START.md`

Authority: these files sit under the Awakening Eden source of truth
([`../AWAKENING_EDEN_REGENERATIVE_SOURCE_OF_TRUTH_v1-1.md`](../AWAKENING_EDEN_REGENERATIVE_SOURCE_OF_TRUTH_v1-1.md)).
Benjy's field experience decides what Eden recommends; the sources decide what Eden may claim.
