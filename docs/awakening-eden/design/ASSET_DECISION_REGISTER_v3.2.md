# Asset Decision Register v3.2

Historical register. For the current homepage circle, Living Library header, village supporting art and portal-card treatment, follow `VISUAL_LOCK_2026-10-03.md`; it overrides older asset assignments here. Older masters remain for rollback only.

## Retain as canonical

- `solar-tree-heart-lotus-portal-*`: flagship threshold; maximum once per page.
- `rooted-human-living-earth-portal-*`: Heart, Sofia, inner–outer regeneration and human-learning threshold.
- `lotus-of-life-12-exact.svg`: geometry source of truth.
- `awakening-eden-mark-primary.svg`, `-reversed.svg`, `-one-colour.svg`: small brand uses.
- `painted-botanicals-approved/corners/*`: authentic photo and chapter accents.
- `painted-botanicals-approved/frames/*`: page-edge atmosphere on selected long guides only.
- `living-library-garden-book-*`: Living Library threshold; the responsive AVIF/WebP files are production assets.

## Retain but limit

- `painted-botanicals-approved/dividers/celtic-tree-of-life.webp`: heritage ceremonial divider only. It is not the master logo or the exact Lotus geometry. Keep existing placements only, once per page.
- Painted corners: no more than two visible corner motifs in one mobile viewport and no more than three motif families on one page.
- Page-edge frames: hide below 760 px unless the ornament remains outside reading content and does not create overflow.

## New v3.2 assets

- `links-moonlit-lotus-portal.svg`: compact, dark-page portal for `/links` only.
- `living-library-book-garden-portal.svg`: light vector fallback or small card version; do not replace the painted Living Library threshold where richness is wanted.
- `photo-sprig-olive-rosemary.svg`: practical land/project photography.
- `photo-sprig-lavender-butterfly.svg`: people, ritual and reflective photography.
- `photo-root-fungi-water.svg`: wide lower edge on land, soil and water photographs.
- `root-water-page-edge.svg`: lightweight guide edge, used once and hidden on narrow phones.

## Replace

- Header, footer and favicon usages of `tree-heart-portal-01.webp` or `tree-heart-portal-02.webp` → the simplified vector mark family.
- Empty `rooted-human-living-earth-portal-1120.avif` from v3.1.1 → the repaired non-empty file in this package.
- Any public Flower-of-Life or Seed-of-Life graphic → exact Lotus asset or no geometry.
- Repeated 64 px Tree-heart icons between every section → one or two meaningful dividers per long page.
- Any stretched painted portal in the footer → one reversed vector mark.

## Retire from active use

- Old generated assets containing Flower of Life, Seed of Life or hexagonal circle lattices.
- Duplicate footer logos.
- Duplicate community photographs.
- Decorative botanical art behind body copy when it reduces contrast.
- PNG masters in production HTML/CSS.
- Multiple portal illustrations on one short page.

## Painted chapter dividers · 21 December 2026

Use each painting at most once per page, only at a change of chapter. Both 720 and 1440 px WebP versions live in `assets/dividers/`.

- A · `01-awakening-eden-universal-tree-of-life` for guides, regeneration, Start Here and village life.
- B · `02-benji-celtic-living-land-hummingbird` for land, Benjy, Journey and partners.
- C · `03-sofia-moon-garden-butterfly` for Heart, Thriving, Journal and reflection.
- D · `04-living-library-garden-book` for Living Library and deeper reading.

Keep `celtic-tree-of-life.webp` only where already used, once per page. Retain the files for `botanical-divider-01.webp` through `botanical-divider-06.webp`, `heart-hummingbird-vine-divider.svg`, `lotus-roots-botanical-divider.svg` and `moon-seed-botanical-divider.svg` in the repository. All nine are retired from public pages. Leave `flowing-suns-living-codes-divider-*` unused.
