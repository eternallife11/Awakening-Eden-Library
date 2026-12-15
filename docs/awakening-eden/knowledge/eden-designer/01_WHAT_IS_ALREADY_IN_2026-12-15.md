# What is already in · audit, 15 Dec 2026

Checked: `eternallife11/eden-designer` branch `claude/living-design` (newest, 11 Dec, the browser test build), its `main`
(9 Nov, behind), and this repository's `HEAD`.

## Seed mixes and cover crops

| Item | Already in? | Where |
|---|---|---|
| Winter green manure: oats or triticale, hairy/common vetch, fava, crimson or subterranean clover, daikon, phacelia | **Yes**, one generic card | designer `frontend/src/data/foundations.js` → `BIOMASS_MIXES.cool_season_green_manure`; `docs/FOUNDATIONS_BIOMASS_AND_LEARNING.md` |
| Cereal rye (centeio) | Partly: in the plant pack and seeding rates, **not** in the winter mix card | `plantPacks/biomassEngines.js` a107; `design/biomass.js` `SEED_RATES` |
| Forage pea (ervilha forrageira) | **No** | (added now) |
| Common vetch (ervilhaca) named as such | Partly ("hairy/common vetch"); the plant list only has hairy vetch | `plants.js` p14 |
| Phacelia, oats, white lupin, fava, daikon | Yes, as plants with seeding ranges | `plantPacks/*`, `design/biomass.js` |
| Warm-season biomass mix, syntropic biomass strip, dryland perennial layer | Yes | `foundations.js` |
| **Mixes by soil type** (acid/granite, alkaline/clay) | **No** | (added now) |
| **Mixes by purpose** (compaction, orchard alleys, pollinators, slopes, nitrogen bank) | **No**, except one generic winter card | (added now) |
| Benjy's own house mix by name | **No** | (added now: `benjy_winter_mix`) |
| Seeding rates for a mix | Yes, sole-species ranges with a planning label, and the area calculation | `design/biomass.js` `SEED_RATES`, `seedNeeds()` |
| Portuguese plant names | Yes for many (aveia, centeio, fava, tremoço…) | `plantNamesPt.js` |

## Compaction and daikon

| Item | Already in? | Where |
|---|---|---|
| Daikon as a plant ("Benji pick", soil health) | Yes | `plantPacks/communityStaples.js` a79 |
| Roots-first before ripping; ripping only after a confirmed hard layer | Yes, well done | `foundations.js` `SOIL_PREP_OPTIONS`; `rules/quickAdvice.js` |
| A dedicated "compaction breaker" mix with daikon, and when it does not work | **No** | (added now) |
| Spade/rod test, slake test, jar test written as steps | Partly (Knowledge Garden soil checks) | `knowledge/garden/tips/tips.en.json` (added a compact list: `SOIL_FIELD_CHECKS`) |

## Lime and gypsum

| Item | Already in? | Where |
|---|---|---|
| "Gypsum, lime/dolomite… test before buying" | Yes, one sentence | `rules/quickAdvice.js` `soilCareAdvice()` |
| What each one does and when | **No** | (added now: `SOIL_AMENDMENTS`) |

**Correction we must carry into all guides:** gypsum does **not** fix acid soil. It adds calcium and sulfur without raising
pH, and can lower pH slightly on acid soils. **Lime** (or dolomitic lime) raises pH on acid soils, after a soil test.
Gypsum's real jobs are sodic and dispersive clays, calcium or sulfur where pH should stay, and, together with lime, possibly
easing aluminium toxicity in acid **subsoils** (field results are mixed). Sources: GRDC GroundCover; Anderson et al. 2020;
INIAV Manual de Fertilização das Culturas 2022, §4.5.

## Climate, zone and location

| Item | Already in? | Where |
|---|---|---|
| Choose a broad Mediterranean climate (cold / cool / mild / warm) | Yes | `pages/Intake.jsx` |
| Coldest/hottest temperatures, frost pattern, rainfall, dry months, wind | Yes, typed by hand | `pages/Intake.jsx` |
| Country, region, Mediterranean or other, hemisphere, frost, heat | Yes, in the row pilot | `rules/contourRow.js` |
| **Type where you live → climate is looked up** | **No** | specified in designer `docs/38_CLIMATE_AND_PLACE_START.md`; classifier built |
| **Climates outside the Mediterranean** | **No** | (added now as data: `climateProfiles.js`) |
| Climate chosen first, at the very start | **No**: it sits inside the intake and the row pilot | spec 38 |

## Sources and learning

| Item | Already in? | Where |
|---|---|---|
| Research compass, data-source registry, AI rules | Yes | designer `docs/REGENERATIVE_RESEARCH_COMPASS_v2.md`, `knowledge/*`; this repo's source of truth v1.1 |
| Learning shelf: Agenda Götsch, Terra Sintrópica, Quinta das Abelhas, Regrarians, NRCS, Brad Lancaster, books | Yes (18 entries) | `learningResources.js` |
| Mediterranean case (Freixo do Meio olive grove), SARE cover-crop book, PT biodiverse pastures, EU water-retention catalogue, FAO water harvesting | **No** | (added now, 5 entries) |
| A register of the best Mediterranean sources with what to extract | **No** | [02 register](02_SOURCE_REGISTER_MEDITERRANEAN_2026-12.md) |
| Reference PDFs in Drive (syntropic-agroforestry.pdf, Abundance Agroforestry guidebook, Regenerative-Agriculture-final.pdf, Perennial Pathways, drainage guide, soil sampling guidelines, Regeneration 101) | In Drive only, not extracted | listed in the register |

## On the public site

- `Abundant-Edge-Index.html` names fava, vetch, clover, cowpea, sunn hemp, daikon, chicory.
- `7-First-Steps-Regenerate-Your-Land.html` names tagasaste, pigeon pea, sunn hemp, tithonia, lupins, vetch, clover as
  "placenta species". Several of these (pigeon pea, sunn hemp, tithonia) are frost-tender warm-season plants: in
  Central Portugal they are summer annuals with water at best. Worth a gentle edit later so the page does not read as a
  tropical recipe. Not changed in this pass.
