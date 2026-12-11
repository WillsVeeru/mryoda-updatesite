# Mr Yoda website — complete Codex handoff and working memory

**Date:** 12 October 2026 · Asia/Kolkata  
**Scope:** Work completed in this Codex conversation today: India Yodaara, India MedMatch, India Explore Tests, global search, sourced test data, and the Genetic + Blood tab.  
**Purpose:** Give this file to Claude/cloud/terminal or another coding agent to continue from the current implementation without losing the user's decisions. This is an implementation and decision handoff, not a claim that the site is deployed.

## 1. Read this first

The latest requested website changes are implemented locally. The latest user request is to document all of today's work. Do not restart the design or undo completed work when resuming.

- Repository on this Mac: `/Users/shali/Desktop/webinar-landingpages-mryoda.com`.
- Branch: `mryoda-design`.
- Current HEAD: `aa734d9` — `Yodaara India: landing page from Joey's brief, India checkout, panel hero`.
- Today's subsequent work is **uncommitted**, including important **untracked components, styles, JSON data and image assets**. No commit, push, PR or deployment was performed.
- Local preview was running at `http://localhost:3000`. Do not kill/restart that existing server casually. A cloud environment will have its own checkout and server; the Mac paths will not exist there automatically.
- Chat workspace: `/Users/shali/Documents/Codex/2026-10-12/read-yodaara-india-handoff-md-and`.
- User-facing screenshots/reports: the workspace's `outputs/` directory. Intermediate evidence/source extraction: its `work/` directory.
- A copy of this handoff is also saved in the repository at `docs/CODEX-HANDOFF-2026-10-12.md`.
- **This Markdown transfers the memory, not the actual uncommitted code or binary assets.** The receiving environment needs the current working tree, including every untracked file in the manifest below. Checking out HEAD alone will lose today's work. Do not assume a remote repository already contains it.
- Preserve the user's existing `next-env.d.ts` change. It imports `./.next/dev/types/routes.d.ts`; this was not a website design change made today. Next builds can rewrite it, so save and restore it around verification builds.

### Latest visible outcome

India Explore Tests now has **All / Packages / Single Markers / Genetic + Blood**. Unfiltered counts are **62 / 37 / 25 / 12**. The 12 mixed packages also belong to Packages and All; these counts are overlapping categories, not four disjoint inventories. The first 50 entries are a dated snapshot from mryoda.com; the additional 12 reuse existing homepage packages.

Latest review URL: `http://localhost:3000/shop-tests/?kind=genetic#catalog` with the region set to **India**.

## 2. User decisions and protected boundaries

The user communicates primarily in Telugu with English UI/design terms. They want direct implementation, a clean premium result, good mobile usability, and minimal unnecessary confirmation. Their intent is more important than superseded early design versions.

### Across this work

- Preserve site harmony, established typography, brand colours, and established primary/secondary button styling.
- **USA presentation stays as it is.** India-only changes must remain region scoped. Some shared files were edited, but this does not authorize redesigning USA pages.
- Prefer clear section purposes, breathing room, readable prices, consistent alignment, restrained icons and natural scrolling. Avoid long walls of equally weighted text, repetitive large cards, excessive icons and visual clutter.
- New functionality must have working navigation, details, cart and responsive states, not just an attractive static appearance.
- No live checkout/payment/booking/callback submission was made during verification. Do not describe prototype success states as completed live integrations.

### Yodaara copy and design locks

- Read `YODAARA-INDIA-HANDOFF.md`, `docs/yodaara-india/yodaara-india-content.md`, and `docs/yodaara-india/DESIGN-MEMORY.md` before further Yodaara work. The original 13-page brief is `docs/yodaara-india/Yodaara India Content updated.pdf`.
- Joey's copy remains verbatim. The content source is `src/lib/yodaara/content.ts`, especially the `*India` exports. Preserve the founder quote and complete FRAT statistics. Never shorten FRAT statistic 2 to “2 in 3 children improve”. Preserve Joey's spelling, including “Pediatrician”, “authorisation”, “behaviour” and “programme”.
- Ask before adding new Yodaara marketing copy. The user explicitly authorized the removals and functional labels recorded below.
- **Do not edit `src/components/yodaara/IndiaHero.tsx`.** Preserve its original Indian toddler photo, composition, type, handwriting, tiles, responsive treatment and copy.
- **Do not redefine `.ybtn-*`.** Preserve the charcoal pill, cream label, and animated brand-gradient hover/focus treatment, including the existing cream veil. Ghost/light variants are also protected.
- Preserve the Yodaara palette: ink `#2b2118`, cream `#faf5ec`, paper `#fffdf8`, cream-deep `#f2e7d5`, line `#e8dcc7`, orange `#e2561e`, accent ink `#b03e10`, soft ink `#75634e`. Do not extract a replacement palette from a reference image.

### Explicit user-approved exceptions and final preferences

1. **Remove repeated decorative eyebrow lines above section titles outside the existing home hero.** The user finds long repeated uppercase labels crowded and aesthetically distracting. This overrides their presence in Joey's original brief. Original content data stays intact; suppression is presentation-level. Functional labels, steps, counts, prices, product names and benefit text remain.
2. Remove the India checkout's large introductory heading, eyebrow, caption and paragraph. Begin with back navigation and the progress steps.
3. Replace the India clay FRAT image and early-years clay video with suitable natural-light Indian family photography matching the hero's visual feeling. Preserve the founder video and the protected hero.
4. Panel and checkout summaries must be **light**, readable surfaces. The included Initial membership benefit is the explicit exception and uses the established deep-green membership card theme.
5. The membership benefit must retain exactly: **“Includes 12 months of Mr Yoda Initial Membership.”** Use the existing Initial texture/green theme and Tenor Sans tier display type. Never use orange or Premium's brown/bronze treatment for Initial.
6. Use plain `NABL / CAP`, `Doctor reviewed`, `Private` text below the authorisation card, outside the checkout order summary. No coloured badge backgrounds.
7. Remove product icons beside India checkout titles for the Autism Decoder Panel, FRAT and free screening call, including the summary.
8. The Yodaara home floating CTA is **centred**, has **no price**, and is **not a full-width strip**. Exact label: “Book Autism Decoder Panel”. Show only after the main hero leaves view.
9. In “Signs parents often notice first”, replace the six numbers with meaningful Google icons filled with the existing brand gradient. This does not authorize decorative icons everywhere.
10. The MedMatch float has a different final requirement: show the flagship product identity and its price clearly alongside the green Buy now button. Do not apply Yodaara's no-price rule to MedMatch.

The eyebrow decision was saved as a **note for Joey** in repository documentation. **No external message was sent to Joey.** The user wanted the next terminal/Claude review to remember this decision.

## 3. Yodaara — audit, redesign and final behaviour

### Routes covered

`/yodaara`, `/yodaara/panel`, `/yodaara/frat`, `/yodaara/get-started`, `/yodaara/checkout`, with India selected, at **1440, 1024 and 390 px**. USA isolation was checked across the same routes and widths.

### Issues originally identified, then corrected

| Area | Finding | Final treatment |
| --- | --- | --- |
| Alignment | Extra founder inset; inconsistent heading splits, summaries and sticky offsets | Shared gutters, 24px desktop grid gaps, aligned headings/body columns and consistent summary positioning |
| Spacing | Overlapping sections, nested padded surfaces and uneven density | Flatter sections, consistent rhythm and varied editorial layouts |
| Type hierarchy | Oversized secondary phone headings, competing FAQ text and category counts | Balanced headings, smaller secondary phone type, readable counts below titles where needed |
| Consistency | Old shadows, bordered outer cards and gradients differed from the approved India language | Cream/paper/white grounds, restrained flat cards; boundaries retained on actual controls |
| Phone reading | Narrow two-column systems/signs, inconsistent gutters and cramped controls | Single-column reading where appropriate, 16px gutters, long labels wrapping and usable touch targets |
| Text density | Repeated equal-weight cards and pinned early-years text | Natural scrolling, paragraph grouping, category disclosures and quieter section composition |
| Contrast | Text over dark/unloaded video, dark summaries and weak translucent labels | Photography in its own area, light summaries, dark readable text and opaque key labels |
| Region accuracy | India custom selector still had example dollar prices and USA labels | India full/custom prices, membership conditions, India trust text and India checkout URLs |
| Final float audit | Clipped Payment step, 21px phone support/bar overlap, footer logos covered, support form behind header | Complete labels, measured bottom-bar clearance, reserved footer space and bounded scrollable support dialog |

### Home `/yodaara`

- Main hero is unchanged.
- Booking inclusions reorganized as a clear package with two included parts and a restrained plus separator.
- Eight body-system categories use compact disclosures rather than a long set of equally prominent text cards.
- Membership benefits use a tidy disclosure layout; original copy remains available.
- FRAT section uses the new family photo, better-spaced stats/source/booking areas, and unchanged detailed statistics and pregnancy note.
- The early-years section now uses `IndiaEarlyStory.tsx`: a father/child photograph, natural scrolling, age disclosures, and a simple step sequence. The old India pinned clay-video treatment is not the final design.
- `IndiaTextPassages.tsx` groups longer copy into visual passages without paraphrasing its wording. It returns the original text for USA.
- My Health is a three-step timeline, not another identical card grid.
- Founder story has aligned copy and keeps the existing video. Play/action icons use restrained Material Symbols where appropriate.
- Specialist/section spacing follows the same rhythm.
- Signs use six Material Symbols: `visibility`, `chat_bubble`, `record_voice_over`, `repeat`, `hearing`, `groups`; each uses the existing gradient. Signs copy is unchanged.
- `IndiaBookingFloat.tsx` observes the protected hero and shows a centred “Book Autism Decoder Panel” link to `/yodaara/checkout?item=panel` only after the hero bottom passes the viewport top. Hidden state is inert. No price, no wide strip.
- Callback/support controls remain clear of this CTA, including on phones. Footer padding reserves space so accreditation marks remain visible.

### Panel `/yodaara/panel`

- Shared alignment/type/spacing corrections and a Back to Yodaara link.
- Light panel summary; original primary button styling and gradient hover remain.
- `IndiaPanelExplorer.tsx` presents **21 tests in eight categories** with accessible category controls, counts, detail regions and working `#cat-N` links. All names/details remain accessible.
- India custom selection uses category/test disclosures, soft selected and unselected tones, comfortably sized rows and a **12px rounded progress rail**.
- The count is immediate/clear for India. Empty selection cannot book. The existing minimum-category guidance is preserved (`MIN_CATEGORIES = 4`).
- **Full selection fix:** all 21 tests/all categories link to `/yodaara/checkout?item=panel` with no custom query flags. This preserves the full panel's price and included membership.
- Partial selection uses categories/tests/FRAT query information, shows **“Price confirmed by our team”**, and does not include membership. India links do not carry the old dollar-based `price` query parameter.
- Category numbers in this explorer remain useful navigation. The user's removal of 1/2/3 referred to the six home signs, not every numeric count or step throughout the site.

### FRAT `/yodaara/frat` and Get started `/yodaara/get-started`

- Back links, shared heading alignment, section spacing, flat/light surfaces and responsive booking layouts.
- `RegionFratImage.tsx` swaps in the natural-light family photograph only in India; USA retains its original clay artwork.
- Entry cards, price rows, actions and report-preview layouts were adjusted for readability and phone width.
- Decorative eyebrows are suppressed in India; functional names/prices/actions remain.
- Existing India prices and checkout routes are retained; no new marketing copy was invented.

### Checkout `/yodaara/checkout`

- Back navigation comes before the three-step rail. At the first step it returns to `/yodaara/get-started#entry-points`; later steps go back to review/details without discarding entered form details.
- Progress rail is **10px high**, rounded, with clear current/completed states. Phone labels fit fully.
- Large introductory heading/eyebrow/paragraph is hidden for India.
- More breathing room around fields, summary, product text and payment choices. Payment choices use a readable one-column arrangement.
- Product/title artwork/icons are removed in India; USA keeps them.
- Order summary is light with readable dark text.
- Full panel and FRAT show the unchanged 12-month membership sentence as a green Initial benefit card. Screening/custom panel do not show this included-membership reward.
- The benefit reuses `TIER.initial.cardBg`, `/membership/card-texture.webp`, and the exported Tenor Sans `membershipDisplay` from `MembershipTierCard.tsx`; it is not a newly invented membership brand.
- Plain trust text is outside the summary, below the authorisation note.
- Existing India options: UPI/cards/netbanking; USA keeps its existing choices. Free screening's final step is Confirm, without a payment charge.
- The phone/tablet fixed bottom dock is measured with `ResizeObserver` into `--yd-checkout-dock-height`. Support stack sits **16px above the actual dock**, including tall custom-price text. Footer reserves the dock height.
- When support opens, the invisible back-to-top control no longer occupies space. Dialog maximum height keeps it below the header and permits internal scrolling.

### Yodaara price/booking facts to preserve

| India offering | Current Yodaara flow |
| --- | --- |
| Screening call | Free; confirm flow |
| FRAT | ₹12,999; ₹14,999 struck; includes 12 months Initial membership |
| Full Autism Decoder Panel | ₹1,00,000; includes 12 months Initial membership |
| Custom panel | Price confirmed by our team; no included membership |

**Existing unresolved cross-catalog discrepancy:** the separate unified `src/lib/catalog.ts` Yodaara panel item still has ₹88,999/₹89,999, while the India Yodaara panel/checkout flow uses ₹1,00,000. That older shared catalog record was not reconciled in today's design task. Do not silently replace the approved flow price; confirm the commercial source before a future reconciliation. FRAT's unified catalog price is ₹12,999.

### Implementation boundaries

- `RegionShell.tsx` adds `data-region` and `data-yodaara-page` to the existing root.
- `src/app/yodaara/layout.tsx` imports `india-design.css` then `india-editorial.css`; order matters. The latter includes final preference overrides. JSX can still contain USA dark classes while India scoped CSS correctly gives the rendered light appearance.
- Styling is scoped to the five India routes; global footer/support selectors are guarded by India-specific roots/data hooks.
- Shared `Chrome.tsx` adds `data-yd-fabs`, `data-yd-home-fabs`, `data-yd-checkout-fabs` hooks, not a sitewide restyling of support controls.
- Material symbols are vendored locally in `src/lib/generated/yodaara-material-symbols.json`, rendered through `MaterialIcon.tsx`/the India branch of `YdIcon.tsx`, with `public/yodaara/MATERIAL-SYMBOLS-LICENSE.txt` retained.
- GSAP reveal displacement/duration is calmer for India. Region-dependent effects rerun on region changes; disclosures refresh ScrollTrigger after their layout changes. Reduced motion is supported.
- GSAP `clearProps: "all"` can wipe inline styles from animated elements. Keep essential inline backgrounds on inner elements rather than the cleared wrapper.

### New visual assets and reference provenance

- `public/yodaara/images/india-frat-family.webp`: Indian mother/child in warm natural consultation-room light.
- `public/yodaara/images/india-early-family.webp`: Indian father/toddler with wooden blocks in natural daylight.
- These were generated with the built-in image-generation tool and optimized as WebP. They are illustrative imagery, not patient testimonials.
- Full generation prompts are saved in `outputs/yodaara-image-prompts.json`; copies of both images are also in outputs.
- User reference: `https://www.instagram.com/yodaara/`; established India hero and the site's existing visual system guided the result.
- User supplied an Initial membership screenshot and mentioned the Mr Yoda Figma handoff as an optional reference. The implementation reuses the actual existing membership card theme; do not claim a new Figma edit was made.

## 4. MedMatch — final India page arrangement

User goal: customers should find and buy the flagship panel immediately, rather than discovering it near the footer after a long scroll.

### Final sequence

1. Existing MedMatch hero, with revised actions.
2. **Main MedMatch panel + membership product presentation** (`MedMatchPanelHero`).
3. Other MedMatch panel choices (`MedPanels`, anchor `#panels`).
4. Problem/explanation section.
5. Real examples.
6. Who it is for.
7. Benefits.
8. FAQ.

The first request moved “Choose your panel” directly below the hero. The later request moved the flagship panel above the other choices. This final order supersedes the intermediate order shown in early screenshots.

### Hero actions

- Primary: **Buy now — ₹24,999**, from `planFor(country, "medmatch")` rather than a separately hard-coded number.
- Secondary: **View all panels**, scrolls to `#panels` with an offset that clears the header.
- The earlier **View panel details** hero action was removed as requested.
- Buy stages the membership purchase with `stageMembershipPurchase(plan.id)` and navigates via `membershipCheckoutHref(plan.id)` using the existing flow. An unauthenticated visitor is sent to login with the checkout destination preserved, e.g. `/login/?next=%2Fmembership%2Fcheckout%3Fplan%3Dmedmatch`.

### Main panel presentation

- A dedicated prominent product layout, not the old compact footer price block.
- Desktop: large established MedMatch photo beside the panel/membership information, benefits, annual price and actions.
- Smaller screens: offer information comes before the photo; actions stack cleanly.
- Final photo is **image only**. All overlay words/captions on it were removed at the user's request.
- Keep **Choose plan · ₹24,999** and **Plan details**. Plan details uses the existing `PlanDrawer` and regional membership sheet.
- The duplicate **Pay once / Order your kit** block and its extra standalone-kit explanation were removed from this India page. Do not reintroduce it beneath the membership offer.
- Existing panel carousel/cart behaviour stays available in the other-panels section.

### Floating purchase action

- Appears only after `#med-hero` has scrolled out of view.
- Centred white capsule with an existing green primary **Buy now** button.
- Summary clearly shows **MedMatch + membership** and **₹24,999 / year**. Do not reduce it back to an unexplained Buy now button.
- Uses the same membership plan and purchase handler as the product offer.
- Measured `--medmatch-float-height` reserves footer clearance and positions mobile support controls. Safe-area padding and reduced-motion handling are included.
- Shared Chrome adds only the India `/medmatch` `data-medmatch-fabs` hook.

### Files and region protection

- Updated `src/components/marketing/MedMatch.tsx`.
- New `MedMatchPanelHero.tsx`, `MedMatchPanelHero.module.css`, `MedMatchBookingFloat.tsx` in the same directory.
- USA continues through `MedMatchGate` to `src/components/marketing/usa/MedMatch.tsx`, which was not changed. Do not confuse the India component's historical name with a shared authorization to redesign USA.
- No new MedMatch image generation was needed; the product presentation reuses `plan.image`.
- Preserve the existing **₹24,999 annual membership plan price**. A price for a different MedMatch product on the live main site is not authority to overwrite this plan.

## 5. Explore Tests and global search — final India design

### Catalog layout

- Removed the local catalog sidebar/filter sheet, including Category, Gender, By organ, Health condition and price controls from the results area.
- The banner search and header search on India Explore open the **global search dialog**, with query/filter state carried over.
- Catalog's main controls are the type tabs immediately before **Sort by**.
- Initial tabs were Packages / Single Markers. User then requested All, and finally the homepage mixed genetic/blood packages. Final order is **All / Packages / Single Markers / Genetic + Blood**.
- All is the default. All matching entries are on one page. **No pagination or 50-page navigation** remains in India Explore.
- Sort modes remain Popularity, Price: Low to High, Price: High to Low, Name: A to Z.
- Cards retain full readable titles, published report timing/counts, price/MRP when present and cart actions. Do not truncate important test names just to force uniform rows.
- Desktop/tablet use multiple columns; phones use one. Tabs become a **2 × 2 group on phones**, so all four choices are visible. Below 361px their numerical counts are visually hidden so labels fit; labels remain intact.
- Type tabs support ArrowLeft/ArrowRight/Home/End, selected tab state and a labelled results panel. Counts reflect current search/facets.
- The phone health-assistant float is a compact circle on India Explore. Hidden support/back-to-top placeholders are removed from its layout instead of reserving invisible space. USA controls retain their existing treatment.

### Global search filters

- Old native filter dropdown presentation was replaced with compact group buttons: **Category, Gender, By organ, Health condition, Price, Test type**.
- Only one inline option panel is expanded at a time. Options are wrapping selectable pills with clear selected states. It is touch-friendly and scrollable on short screens.
- Group counts, removable selected-filter chips, Clear all and Done are supported. Done closes the panel and returns focus to its trigger.
- Test type contains all four final choices, including Genetic + Blood.
- **Recent searches, Trending, Popular tests and Explore** remain available both in the empty state and below results in India search.
- Recent searches use the existing local browser storage mechanism (`mryoda_recent_searches`, max six); do not present them as an account-synced backend feature.
- Query-only, filter-only and combined results work. A constrained search suppresses unrelated site-page results.
- Typed result links carry the chosen filters into Explore. When a type is already selected, the link must not silently switch to All and lose it.
- Search from the header/keyboard clears stale seeds appropriately for India; the catalog banner dispatches `open-global-search` with the current query.
- Existing keyboard navigation, focus trapping, Escape close and navigation behaviour are preserved.

### Shared filter contract

`src/lib/shop-filters.ts` is the source of truth for parsing, matching and serializing:

```ts
type ShopFilters = {
  cats: string[];
  organs: string[];
  conditions: string[];
  gender: "all" | "male" | "female";
  band: string;
  chip: string;
  kind: "all" | "panel" | "single" | "genetic";
};
```

- `SHOP_TYPES` supplies labels/order to the catalog, search filter controls and result handoff.
- `emptyShopFilters`, `readShopFilters`, `shopFilterCount`, `matchesShopFilters`, `matchesShopKind`, `shopResultsHref` keep behaviours aligned.
- URL keys: `q`, repeated `cat`, repeated `organ`, repeated `condition`, `gender`, `price`, `chip`, `kind`; output anchors to `#catalog`. Default All is omitted from the query.
- Categories/organs/conditions are normalized against allowed values case-insensitively and deduplicated. Invalid values fall back safely.
- Matching is OR within a multi-select group and AND between groups. Ungendered tests remain eligible for either gender.
- Catalog type counts are computed with other constraints active but without the selected type restricting the count source.
- Legacy smart-search mappings can match the new source tests through synonyms; they are not limited to old slugs.

## 6. The 50 tests sourced from mryoda.com

The user specifically requested approximately 50 real tests from the main website, all on one page. Today's source snapshot contains **25 packages and 25 individual tests** from the public diagnostics catalog, captured **2026-10-12**.

- Source entry point: `https://www.mryoda.com/diagnostics/`.
- Captured public product URLs are for **Ameerpet (HQ)**. Treat these as that dated/location-specific snapshot, not verified live prices for every city.
- The publicly visible cards and publicly rendered product detail pages supplied the names, prices, source membership prices, report timings and included-test text. Anonymous API calls returned 403; no authentication or access restriction was bypassed.
- Runtime source: `src/lib/generated/india-shop-catalog.json`.
- Every entry has an `india-` slug, local `/tests/india-...` route, `sourceUrl`, `sourceDate` and India region restriction.
- Existing exported `TESTS` remains intact for legacy routes/USA. `INDIA_SHOP_TESTS` exposes the 50 new entries. `testsFor("India")` returns those 50; `testsFor("USA")` retains the legacy regional data.
- Package/individual classification follows the source site's grouping. Some source “single” entries are profiles such as CBC; do not silently reinterpret their source classification.
- Browse taxonomy (categories/organs/conditions/chips) was mapped locally; it is not claimed as a verbatim source taxonomy.
- Description uses a complete source sentence when available. Vitamin Wellness Panel has no description because none was available in the captured source; do not invent one.
- Missing report timing/MRP/count remains missing. Do not invent a 6-hour turnaround or a crossed-out price. `markerCount: 0` denotes a count that was not published; it does not mean the test measures nothing.
- An explicit published marker count can differ from the number of strings in `tests_included`. Use `markerCount()` rather than assuming `markers.length` is the commercial count.
- Explicit `memberIN` values are retained. Do not normalize every source member price to a uniform 10% if the source provided another amount.
- Source records are interleaved package/test, preserving the source list order within each group.

### Details and cart integration

- `src/lib/catalog.ts` adds the 50 records with existing `shop:<slug>` cart IDs. Published sample type is used when present.
- `src/app/tests/[slug]/page.tsx` generates the 50 new detail routes alongside legacy routes. Metadata uses sourced timing only when available.
- `TestPage.tsx` handles source records separately: actual computed discount when MRP is present, no invented fixed Save 20%, no unsupported timing/collection/US-lab claims in the changed source-specific blocks, and no fake empty marker list. Legacy presentation stays on its existing branch.
- `ExploreBanner.tsx` supports published marker-count overrides and avoids zero-marker badges.
- The production route count rose from the earlier Yodaara audit's **152** to **202** after these source pages. Older reports mentioning 152 are historical, not the latest build count.

### Source evidence and extraction artifacts

- `outputs/india-catalog-source-audit.csv`: all 50 names, source grouping, selling/MRP/member prices, report times, public source URLs and capture date.
- `work/mryoda-source-rows.json`: observed card rows and source links.
- `work/mryoda-catalog-source.json`: sanitized source details.
- `work/fetch-mryoda-catalog.py`, `work/build-india-catalog.py`: extraction/generation helpers where available. These are intermediate workspace artifacts, not required runtime dependencies.
- Do not copy `.env.local`, credentials, unrelated source-page internal fields or raw diagnostic dumps into a cloud handoff. The generated runtime JSON and public audit table are the relevant data.

## 7. Genetic + Blood — latest addition

The user asked to add the same genetic + blood mixed packages already present in the homepage's “What we test” section. The chosen clear tab label is **Genetic + Blood**; it is not a new marketing product name.

- Homepage is currently rendered by `src/components/marketing/usa/MembershipPage.tsx` in both regions, with region-aware pricing/content. Despite the `usa/` filename, its “What we test” packages are present on the India homepage too.
- Existing source: `src/lib/usa-test-packages.ts` (`USA_TEST_PACKAGES`, `USA_PACKAGE_PRICE`).
- Added only packages with **both `genes > 0` and `bloodTests > 0`**: 12 entries. Basic Health Screen is blood-only; five other packages are gene-only. Those six are not falsely included in this mixed tab.
- New adapter: `src/lib/india-genetic-tests.ts`.
- `INDIA_GENETIC_TESTS` reuses exact homepage names/descriptions/counts/prices. It adds browse taxonomy and `packageSlug`, `geneCount`, `bloodTestCount` metadata.
- `exploreTestsFor("India")` combines the 50 source entries with these 12; **only Explore/global search use this combined helper**. `testsFor("India")` remains the 50-entry source snapshot for other consumers. USA receives the original `testsFor("USA")` data.
- `kind` of each mixed item remains `panel`; `genetic` is a filter value. Thus Packages = 37, Single Markers = 25, Genetic + Blood = 12, All = 62 when no other filters are active.
- Cards show separate **Genes** and **Blood tests** counts. They do not merge these into an ambiguous combined marker total.
- `exploreCartId()` keeps **`package:<original-homepage-slug>`** for these products and `shop:<slug>` for ordinary tests. This avoids duplicate/conflicting cart identities across homepage and Explore.
- `AddToCartButton` gained an optional explicit `cartId`; its default and style remain unchanged. Global search passes the adapter's cart ID.
- The existing homepage `PackageDrawer` is now exported from `src/components/marketing/usa/TestPackages.tsx` and reused in India Explore. **That file's only change is the export; no USA layout/content was redesigned.**
- Card clicks open the package drawer directly. Search links deep-link to `/shop-tests/?kind=genetic&package=<original-slug>#catalog`, which hydrates the appropriate drawer. Closing removes the package query parameter, preserving other current query parameters.
- Adding from the drawer uses the shared catalog item and closes the drawer; removing works normally. Search results and type-filter handoff support the new category.
- No new 12 detail routes were generated: these products reuse their existing package drawer, so the latest build still has 202 routes.

**Important existing data status:** `USA_PACKAGE_PRICE` explicitly documents the homepage's ₹3,999 / ₹4,799 pair as **placeholder pricing awaiting the client's list**. `usa-test-package-includes.ts` likewise labels its detailed blood/gene/condition lists as older drafted placeholders awaiting the lab menu. Today's task reused the existing homepage products as requested; it did not independently verify those 12 commercial offerings or rewrite their contents. Do not confuse them with the 50 freshly sourced mryoda.com entries. Resolve this existing source-status limitation with the owner before commercial publication.

## 8. Validation completed and limits

### Yodaara

- Five India routes × 1440/1024/390px checked, then rechecked after user refinements.
- No horizontal document overflow in final checked views.
- Centred home float measured **0px horizontal centre offset** at all three widths.
- Final audit fixed: clipped Payment label; **21px** phone support/dock overlap; footer-logo coverage; support form extending behind header.
- Support/dock gap is 16px. An additional 768px checkout/custom-price check passed. Phone support starts below the header (recorded 102px on home and 114px on checkout versus 76px header bottom).
- Content-preservation check retained **121 home source strings** and **58 test/category/detail strings**, with user-approved decorative labels hidden from presentation rather than deleted from data.
- Selection tested through **21 → 20 → clear → 21**; empty booking disabled; full selection reaches the full product with membership; back navigation retains entered test details.
- USA comparisons checked all five routes/three widths. India float, benefit and layout hooks were absent; USA checkout product icons remained.
- `IndiaHero.tsx`, Yodaara content data, FAQ data and global palette/button definitions were unchanged against the baseline.

### MedMatch

- Checked desktop/tablet/phone and narrow 320px states, including 1440, 1024 and 390 widths.
- Verified new section order, readable product photo, #panels anchor, purchase staging/login next destination, visible product+price float and support/footer clearance.
- No payment was submitted. The region-specific USA component remained unchanged.

### Explore/search and Genetic + Blood

- Checked **1440, 1024, 390, 320px** for tabs, filter option wrapping, cards, phone controls and document overflow.
- New four-tab phone layout has 44px minimum-height tab targets; no truncated labels/horizontal overflow in checked widths.
- Verified selected tab/deep-link hydration, keyboard End navigation to Genetic + Blood, opening an existing package drawer from a card and from search, add/remove through the shared package cart identity, and global filter persistence.
- Temporary test cart addition was removed after verification.
- Programmatic checks: exactly 50 source entries; 12 exact mixed homepage adapters; 62 unique combined slugs; shared cart IDs and price match; type counts; heart facet + genetic filter returns two homepage packages; filter URL round trip; USA data equality.
- Earlier search work checked sorting, filter/search combinations, result-to-catalog handoff, source detail routes and cart actions.
- This is responsive/functional verification of the implemented views, not a claim of an exhaustive accessibility certification or production integration test.

### Build/lint

- Latest **TypeScript check passed** (`npx tsc --noEmit`).
- Latest production build passed: **202/202 static pages**, after the Genetic + Blood addition. It used an isolated `.next-genetic-check` output and restored `next-env.d.ts`; temporary output was removed afterward.
- Earlier Explore isolated build was `.next-explore-final`, also passed and cleaned up.
- `git diff --check` passed.
- Focused lint passed for new filter/helper/adaptor/cart-control files. Existing full-file lint findings remain in older Shop/Chrome/SearchPanel/CheckoutFlow code (including React state-in-effect/ref patterns and existing image/anchor rules). **Do not claim the entire repository is lint-clean.**
- No test suite was added merely to mirror these small UI changes. Targeted data/URL/cart assertions and actual browser checks were used.

## 9. Known pending work and traps for the next agent

1. **Code transfer:** this Markdown alone cannot materialize uncommitted code/images in a cloud checkout. Transfer the current working tree, especially untracked files, before assuming the implementation exists there. No deployment is implied.
2. **Stale older handoff sections:** the root Yodaara handoff still has historical notes such as “items 17–25 not started”, “configurator shows $”, and some dark-summary descriptions. The latest design memory and this file take precedence for today's implemented presentation/flow. Do not treat an old numbered checklist as a current comprehensive content-certification result; compare current code to Joey's brief if doing a separate content rollout.
3. **Backend prototypes:** Yodaara checkout/callback flows remain prototypes; no new live payment, callback, OTP/upload or booking integration was implemented in this design work. Verify the actual service boundary before claiming production readiness.
4. **EMI FAQ:** original handoff says Joey's instalment FAQ has no answer and is omitted. Do not invent an answer.
5. **FRAT pregnancy:** the existing pregnancy CTA still points to `/yodaara/frat` until a dedicated page exists.
6. **Quiz:** the earlier “Take the 2-minute quiz” destination uses free screening because the quiz is not implemented. Do not claim a quiz was built today.
7. **Specialist consent:** original handoff flags Dr Garlapati Swetha, Dr Puja Grover Kapoor and others as needing written consent before listing. No new consent was obtained in this task.
8. **Homepage mixed-package placeholders:** commercial price and detailed contents need authoritative owner/lab confirmation as described above. Do not silently convert guessed contents into “verified live data”.
9. **Yodaara price discrepancy:** unified catalog vs dedicated India full-panel flow remains a pre-existing commercial consistency issue; details in section 3.
10. **Source data freshness:** the 50 tests are a 12 October snapshot, not a live API integration. Their category metadata is a local browsing map. Re-fetch through permitted public pages when an update is requested.
11. **No unknown values filled by invention:** missing source report times, descriptions, MRP or counts stay absent. Preserve published member prices and source spelling unless the user authorizes normalization.
12. **Region guards:** `usa/` directory names do not always mean USA-only (homepage membership/package components are shared); actual gates and `country` branching decide behaviour. Conversely, India Explore improvements must not leak into `usa/Shop.tsx`.
13. **Counter/screenshot timing:** existing animated counters can create transient screenshot differences. Hydration can briefly display default All before URL filters apply; confirm settled state before interpreting it as a regression.
14. **Support/floating clearance:** preserve `--yd-checkout-dock-height`, `--medmatch-float-height`, safe-area treatment, footer reserves and guarded data hooks. Do not fix a float using an unscoped sitewide bottom offset.
15. **Current request was documentation:** no new design changes were requested after the Genetic + Blood implementation. Continue only with the user's next instruction rather than inventing another redesign.

## 10. File map for continuing implementation

All paths in this section are relative to the repository root.

| Area | Key files | Responsibility |
| --- | --- | --- |
| Yodaara region/scope | `src/app/yodaara/layout.tsx`, `src/components/yodaara/RegionShell.tsx`, `src/app/yodaara/india-design.css`, `src/app/yodaara/india-editorial.css` | India-only selectors, initial audit styles, final editorial/preferences/float overrides |
| Protected Yodaara sources | `src/components/yodaara/IndiaHero.tsx`, `src/lib/yodaara/content.ts`, `src/lib/faq-data.ts`, `src/app/globals.css` | Hero, verbatim copy, FAQs, palette/button definitions; unchanged |
| Home orchestration | `src/components/yodaara/HomeExperience.tsx`, `IndiaBookingFloat.tsx` | India composition, reveal behaviour, post-hero booking float |
| Home sections | `BodySystems.tsx`, `BookingIncludes.tsx`, `FinalCta.tsx`, `FounderStory.tsx`, `FratSpotlight.tsx`, `HowItWorks.tsx`, `MembershipCallout.tsx`, `MyHealthSection.tsx`, `SignsSection.tsx`, `Specialists.tsx`, `ThreeWays.tsx` under `src/components/yodaara/` | Individual section presentation and eyebrow hooks |
| India reading primitives | `src/components/yodaara/IndiaDisclosure.tsx`, `IndiaTextPassages.tsx`, `IndiaEarlyStory.tsx` | Disclosure accessibility, unchanged-copy grouping, photo/early-years layout |
| Panel and booking | `src/components/yodaara/PanelExperience.tsx`, `IndiaPanelExplorer.tsx`, `PanelConfigurator.tsx`, `CheckoutFlow.tsx` | Test categories/selection, India pricing/links, checkout steps and summary |
| Secondary routes | `src/app/yodaara/frat/page.tsx`, `get-started/page.tsx`, `checkout/page.tsx`; `RegionBackLink.tsx`, `RegionFratImage.tsx` | Back links, region-aware photo, layout class hooks |
| Icons/membership reuse | `src/components/yodaara/MaterialIcon.tsx`, `YdIcon.tsx`; `src/lib/generated/yodaara-material-symbols.json`; `src/components/marketing/MembershipTierCard.tsx` | Material glyph mapping and existing Initial display font export |
| Shared header/support | `src/components/marketing/Chrome.tsx` | Global-search event, India Explore search, regional float/support hooks |
| MedMatch | `src/components/marketing/MedMatch.tsx`, `MedMatchPanelHero.tsx`, `MedMatchPanelHero.module.css`, `MedMatchBookingFloat.tsx` | Section order, flagship offer, purchase actions and float |
| Existing membership contracts | `src/lib/membership.ts`, `src/components/marketing/PlanDrawer.tsx` | Reused plan data/staging/checkout/drawer; not rewritten today |
| Explore UI | `src/components/marketing/Shop.tsx`, `SearchPanel.tsx`, `SearchFilters.tsx`, `ExploreBanner.tsx`, `AddToCart.tsx` | Catalog, four tabs, dialog, filters, cards and cart IDs |
| Catalog/filter data | `src/lib/shop-data.ts`, `shop-filters.ts`, `generated/india-shop-catalog.json`, `india-genetic-tests.ts`, `catalog.ts` | Source/legacy separation, filtering URLs, combined Explore adapter and cart catalog |
| Source detail pages | `src/app/tests/[slug]/page.tsx`, `src/components/marketing/TestPage.tsx` | 50 new routes and accurate sourced price/timing presentation |
| Homepage package reuse | `src/lib/usa-test-packages.ts`, `src/lib/usa-test-package-includes.ts`, `src/components/marketing/usa/TestPackages.tsx` | Existing mixed products/details; only PackageDrawer export was changed in the component |
| Durable notes | `YODAARA-INDIA-HANDOFF.md`, `docs/yodaara-india/DESIGN-MEMORY.md`, `docs/CODEX-HANDOFF-2026-10-12.md` | Older base handoff, final Yodaara preferences, comprehensive current-day handoff |

## 11. Review artifacts and their interpretation

These are under the Mac chat workspace's `outputs/`. Filenames are listed so they remain useful if the folder is transferred. Images are not embedded in this Markdown, so the text remains a standalone cloud handoff.

| Artifact | What it records |
| --- | --- |
| `yodaara-india-design-audit.html` | First audit: issues before fixes and initial corrections; some intermediate treatments were superseded |
| `yodaara-india-design-review.html` | Broader clean/editorial redesign, imagery and final user preferences |
| `yodaara-india-final-audit.html` | Final 15-view Yodaara spacing/overlap audit; historical 152-route build before source catalog additions |
| `YODAARA-DESIGN-MEMORY.md` | Portable copy of the final Yodaara design decisions |
| `yodaara-final-checkout-phone.jpg`, `yodaara-final-checkout-clearance.jpg`, `yodaara-final-home-clearance.jpg`, `yodaara-final-support-phone.jpg` | Final phone alignment, dock/support and footer clearance |
| `yodaara-checkout-initial-membership.jpg`, `yodaara-checkout-initial-phone.jpg`, `yodaara-checkout-no-product-icons.jpg` | Correct Initial green membership card and icon-free India product titles |
| `yodaara-floating-centered-desktop.jpg`, `yodaara-floating-centered-phone.jpg` | Centred price-free Yodaara home float |
| `yodaara-signs-icons.jpg`, `yodaara-signs-icons-phone.jpg` | Gradient Google icons replacing the six signs numbers |
| `yodaara-redesign-frat.jpg`, `yodaara-redesign-early.jpg`, `yodaara-redesign-phone.jpg` | Natural-light photography and calmer content organization |
| `india-frat-family.webp`, `india-early-family.webp`, `yodaara-image-prompts.json` | Generated visual assets and exact prompt provenance |
| `medmatch-hero-price-desktop.jpg`, `medmatch-hero-price-phone.jpg` | Buy now with flagship price and View all panels |
| `medmatch-floating-with-price-desktop.jpg`, `medmatch-floating-with-price-phone.jpg`, `medmatch-priced-floating-final.jpg` | Final identified/priced MedMatch float |
| `medmatch-clean-panel-floating-desktop.jpg` | Clean image-only product offer and float stage; later price refinements take precedence |
| `explore-search-filters-final.jpg`, `explore-search-final.jpg`, `explore-search-mobile.jpg` | Modern global search filters/discovery; captured before the fourth tab addition |
| `explore-catalog-final.jpg`, `explore-catalog-tablet.jpg`, `explore-catalog-mobile.jpg` | Original 50-item/three-tab stage; not the final count after mixed packages |
| `explore-genetic-tab-final.jpg`, `explore-genetic-tablet.jpg`, `explore-genetic-mobile.jpg`, `explore-genetic-search-mobile.jpg` | Latest four-tab catalog and mobile filter state |
| `india-catalog-source-audit.csv` | Exact 50-entry source price/timing/URL provenance |

Intermediate snapshots such as `medmatch-panels-below-hero.jpg`, `medmatch-main-panel-moved.jpg`, `medmatch-product-hero-desktop.jpg`, and early Yodaara floating/summary screenshots are historical. Do not use them to undo the later explicit removal of duplicate Pay once cards, image overlays, orange membership cards or off-centre floats.

Useful local evidence in `work/`: `floating-centering-checks.json`, `membership-theme-checks.json`, `checkout-product-icons-checks.json`, `redesign-browser-qa.json`, `redesign-usa-qa.json`, `redesign-copy-expected.json`, `check-redesign-copy.cjs`, and `final-audit/{before,layout-after,dock-before,dock-after,usa-isolation}.json`. These are previous-run evidence, not substitutes for checking after future edits.

## 12. Safe continuation checklist

1. Read this file and the latest user request before editing. Use newer explicit decisions over historical screenshots/notes.
2. Confirm the cloud/local checkout contains the **current dirty working tree plus untracked files**, not just `aa734d9`.
3. Inspect Git status and preserve unrelated/user changes, especially `next-env.d.ts`. Do not reset the branch or overwrite existing work.
4. Select India through the site's region UI before visual checks. Check USA isolation when editing shared files.
5. For Yodaara, preserve Joey's wording, protected hero, palette/fonts/buttons and final no-eyebrow/green-Initial rules.
6. For MedMatch, preserve early access to the main offer, exact plan source and identified/priced floating CTA.
7. For Explore, preserve the four types, correct overlapping counts, one-page results, modern dialog filters and both data sources' distinct provenance.
8. After meaningful edits, run appropriate type/build checks and inspect the relevant UI at 1440/1024/390px (320px for tight controls). Do not repeat all tests without a reason.
9. Build away from the live dev output using the supported `NEXT_DIST_DIR` configuration. Preserve `next-env.d.ts` around builds. The project uses Next 16.2.9, React 19.2.4, TypeScript, Tailwind 4, GSAP, Framer Motion and Lenis.
10. Report precisely what was implemented, validated and still a prototype. No commit, deployment or live transaction is authorized by the fact that this handoff exists.

## 13. Source catalog appendix — exact snapshot

The following table is generated from the current runtime JSON to avoid transcription errors. A dash means the corresponding source field is absent. Names and amounts retain the captured source formatting. All dates are 2026-10-12.

| # | Name | Type | Price | MRP | Member | Report time | Public source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Full Body Checkup | Package | ₹1,999 | ₹12,999 | ₹1799 | 24 hours | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/full-body-checkup/>) |
| 2 | CBC(Complete Blood Count) | Single | ₹350 | — | ₹315 | 12 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/cbccomplete-blood-count/>) |
| 3 | Heart, Kidney & Metabolism | Package | ₹14,999 | — | ₹13999 | 5 weeks | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/heart-kidney-metabolism/>) |
| 4 | CBP(Complete Blood Picture) | Single | ₹400 | — | ₹360 | 12 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/cbpcomplete-blood-picture/>) |
| 5 | Diabetes, Eyes & Kidneys | Package | ₹14,999 | — | ₹13999 | 5 weeks | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/diabetes-eyes-kidneys/>) |
| 6 | 25 Hydroxy Vitamin D | Single | ₹1,850 | — | ₹1665 | 12–24 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/25-hydroxy-vitamin-d/>) |
| 7 | Bones, Vitamin D & Kidney Stones Gene Panel | Package | ₹14,999 | — | ₹13999 | 5 Weeks | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/bones-vitamin-d-kidney-stones-gene-panel/>) |
| 8 | FBS (Glucose Fasting) | Single | ₹150 | — | ₹135 | 12 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/fbs-glucose-fasting/>) |
| 9 | Weight Loss Gene Panel | Package | ₹14,999 | — | ₹13999 | 5 Weeks | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/weight-loss-gene-panel/>) |
| 10 | PPBS (Post Prandial Glucose) | Single | ₹150 | — | ₹135 | Same day | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/ppbs-post-prandial-glucose/>) |
| 11 | CogniLearn Plus Gene Panel: Children | Package | ₹14,999 | — | ₹13999 | 5 Weeks | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/cognilearn-plus-gene-panel-children/>) |
| 12 | HbA1C | Single | ₹600 | — | ₹540 | 12 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/hba1c/>) |
| 13 | DNA Decoder Basic | Package | ₹16,999 | — | ₹15999 | 5 Weeks | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/dna-decoder-basic/>) |
| 14 | Thyroid Profile (T3, T4, TSH) | Single | ₹610 | — | ₹549 | 12 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/thyroid-profile-t3-t4-tsh/>) |
| 15 | Healthy Ageing 60+ Gene Panel | Package | ₹14,999 | — | ₹13999 | 5 Weeks | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/healthy-ageing-60-gene-panel/>) |
| 16 | Vitamin B12 | Single | ₹1,400 | — | ₹1260 | 12 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/vitamin-b12/>) |
| 17 | Yoda Suraksha Package | Package | ₹999 | — | ₹899 | Same day | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/yoda-suraksha-package/>) |
| 18 | C-Reactive Protein (CRP) | Single | ₹510 | — | ₹459 | 12–24 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/c-reactive-protein-crp/>) |
| 19 | Vitamin Wellness Panel | Package | ₹1,999 | ₹12,710 | ₹1799 | — | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/vitamin-wellness-panel/>) |
| 20 | Liver Function Test(LFT) | Single | ₹700 | — | ₹630 | 12–24 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/liver-function-testlft/>) |
| 21 | Liver, Diabetes & Heart | Package | ₹14,999 | — | ₹13999 | 5 weeks | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/liver-diabetes-heart/>) |
| 22 | CUE (Complete Urine Examination) | Single | ₹300 | — | ₹270 | 12 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/cue-complete-urine-examination/>) |
| 23 | Yoda Monsoon Fever Panel | Package | ₹1,499 | — | ₹1349 | Same day | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/yoda-monsoon-fever-panel/>) |
| 24 | Serum Creatinine | Single | ₹280 | — | ₹252 | 13 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/serum-creatinine/>) |
| 25 | Stroke & Heart Attack Risk | Package | ₹14,999 | — | ₹13999 | 5 weeks | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/stroke-heart-attack-risk/>) |
| 26 | Lipid Profile | Single | ₹700 | — | ₹630 | 12–24 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/lipid-profile/>) |
| 27 | Yoda Suraksha Plus | Package | ₹1,499 | — | ₹1349 | — | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/yoda-suraksha-plus/>) |
| 28 | Renal Function Tests | Single | ₹900 | — | ₹810 | 12 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/renal-function-tests/>) |
| 29 | Thyroid, Anaemia & Energy Gene Panel | Package | ₹14,999 | — | ₹13999 | 5 Weeks | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/thyroid-anaemia-energy-gene-panel/>) |
| 30 | ESR (Erythrocyte Sedimentation Rate) | Single | ₹250 | — | ₹225 | 12–24 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/esr-erythrocyte-sedimentation-rate/>) |
| 31 | Yoda Suraksha Comprehensive | Package | ₹2,499 | — | ₹2249 | SAME DAY | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/yoda-suraksha-comprehensive/>) |
| 32 | Culture & Sensitivity -Urine | Single | ₹1,000 | — | ₹900 | 48–72 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/culture-sensitivity-urine/>) |
| 33 | Yoda Samraksha (Female) | Package | ₹7,999 | — | ₹7199 | — | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/yoda-samraksha-female/>) |
| 34 | Beta HCG | Single | ₹950 | — | ₹855 | 24–48 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/beta-hcg/>) |
| 35 | Gut, Skin & Joints Gene Panel | Package | ₹14,999 | — | ₹13999 | 5 Weeks | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/gut-skin-joints-gene-panel/>) |
| 36 | Blood Group Abo & Rh Typing | Single | ₹200 | — | ₹180 | Same day | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/blood-group-abo-rh-typing/>) |
| 37 | Yoda Samraksha (Male) | Package | ₹7,999 | — | ₹7199 | — | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/yoda-samraksha-male/>) |
| 38 | Calcium - Total | Single | ₹250 | — | ₹225 | 12 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/calcium-total/>) |
| 39 | Yoda Samraksha Plus ( Female ) | Package | ₹9,999 | — | ₹8999 | — | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/yoda-samraksha-plus-female-/>) |
| 40 | APTT (Activated Partial Thromboplastin Time) | Single | ₹590 | — | ₹531 | Same Days (typically within Hrs) | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/aptt-activated-partial-thromboplastin-time/>) |
| 41 | PCOD / PCOS Gene Panel | Package | ₹16,999 | — | ₹15999 | 5 Weeks | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/pcod-pcos-gene-panel/>) |
| 42 | PT(Prothrombin Time) | Single | ₹400 | — | ₹360 | Same day | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/ptprothrombin-time/>) |
| 43 | Yoda Samraksha Plus ( Male ) | Package | ₹9,999 | — | ₹8999 | — | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/yoda-samraksha-plus-male-/>) |
| 44 | Double Marker (Life Cycle) | Single | ₹2,500 | — | ₹2250 | 24 - 48 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/double-marker-life-cycle/>) |
| 45 | Yoda Senior Citizen Male | Package | ₹2,999 | — | ₹2699 | — | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/yoda-senior-citizen-male/>) |
| 46 | Testosterone Total | Single | ₹780 | — | ₹702 | 24 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/testosterone-total/>) |
| 47 | Yoda Senior Citizen Female | Package | ₹2,999 | — | ₹2699 | 12 | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/yoda-senior-citizen-female/>) |
| 48 | Total IgE | Single | ₹700 | — | ₹630 | 12 Hrs | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/total-ige/>) |
| 49 | Pregnancy Well-Being Panel | Package | ₹9,000 | — | ₹8100 | — | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/pregnancy-well-being-panel/>) |
| 50 | Triple Marker (Life Cycle) | Single | ₹2,500 | — | ₹2250 | 3–5 Days | [Source](<https://www.mryoda.com/diagnostics/ameerpet-(hq)/triple-marker-life-cycle/>) |

## 14. Homepage mixed-package appendix

These are the 12 existing mixed products used by the new tab. Current common homepage prices are ₹3,999, was ₹4,799, with the existing placeholder status described above. They retain `package:<slug>` cart identities.

| Package | Slug | Genes | Blood tests |
| --- | --- | --- | --- |
| Heart & Cholesterol | heart-and-cholesterol | 6 | 31 |
| Blood Sugar & Diabetes | blood-sugar-and-diabetes | 10 | 13 |
| Iron Overload | iron-overload | 6 | 5 |
| Liver Health | liver-health | 11 | 16 |
| Kidney Health | kidney-health | 12 | 10 |
| Thyroid | thyroid | 6 | 10 |
| Anemia & Blood | anemia-and-blood | 7 | 17 |
| Nutrition & B-Vitamins | nutrition-and-b-vitamins | 7 | 8 |
| Bone & Vitamin D | bone-and-vitamin-d | 6 | 5 |
| Hormones & Adrenal | hormones-and-adrenal | 3 | 22 |
| Hereditary Cancer Risk | hereditary-cancer-risk | 28 | 3 |
| Heart Rhythm & Muscle | heart-rhythm-and-muscle | 50 | 1 |

## 15. Working-tree file manifest

This is the working-tree snapshot captured while preparing the handoff. `M` means modified tracked file; `??` means untracked/new. `next-env.d.ts` is included for preservation but is an existing user/generated change, not today's visual design work. The two copies of this handoff are additional documentation created after the snapshot.

| Status | Repository-relative path |
| --- | --- |
| ` M` | `YODAARA-INDIA-HANDOFF.md` |
| ` M` | `next-env.d.ts` |
| ` M` | `src/app/tests/[slug]/page.tsx` |
| ` M` | `src/app/yodaara/checkout/page.tsx` |
| ` M` | `src/app/yodaara/frat/page.tsx` |
| ` M` | `src/app/yodaara/get-started/page.tsx` |
| ` M` | `src/app/yodaara/layout.tsx` |
| ` M` | `src/components/marketing/AddToCart.tsx` |
| ` M` | `src/components/marketing/Chrome.tsx` |
| ` M` | `src/components/marketing/ExploreBanner.tsx` |
| ` M` | `src/components/marketing/MedMatch.tsx` |
| ` M` | `src/components/marketing/MembershipTierCard.tsx` |
| ` M` | `src/components/marketing/SearchPanel.tsx` |
| ` M` | `src/components/marketing/Shop.tsx` |
| ` M` | `src/components/marketing/TestPage.tsx` |
| ` M` | `src/components/marketing/usa/TestPackages.tsx` |
| ` M` | `src/components/yodaara/BodySystems.tsx` |
| ` M` | `src/components/yodaara/BookingIncludes.tsx` |
| ` M` | `src/components/yodaara/CheckoutFlow.tsx` |
| ` M` | `src/components/yodaara/FinalCta.tsx` |
| ` M` | `src/components/yodaara/FounderStory.tsx` |
| ` M` | `src/components/yodaara/FratSpotlight.tsx` |
| ` M` | `src/components/yodaara/HomeExperience.tsx` |
| ` M` | `src/components/yodaara/HowItWorks.tsx` |
| ` M` | `src/components/yodaara/MembershipCallout.tsx` |
| ` M` | `src/components/yodaara/MyHealthSection.tsx` |
| ` M` | `src/components/yodaara/PanelConfigurator.tsx` |
| ` M` | `src/components/yodaara/PanelExperience.tsx` |
| ` M` | `src/components/yodaara/SignsSection.tsx` |
| ` M` | `src/components/yodaara/Specialists.tsx` |
| ` M` | `src/components/yodaara/ThreeWays.tsx` |
| ` M` | `src/components/yodaara/YdIcon.tsx` |
| ` M` | `src/lib/catalog.ts` |
| ` M` | `src/lib/shop-data.ts` |
| `??` | `docs/yodaara-india/DESIGN-MEMORY.md` |
| `??` | `public/yodaara/MATERIAL-SYMBOLS-LICENSE.txt` |
| `??` | `public/yodaara/images/india-early-family.webp` |
| `??` | `public/yodaara/images/india-frat-family.webp` |
| `??` | `src/app/yodaara/india-design.css` |
| `??` | `src/app/yodaara/india-editorial.css` |
| `??` | `src/components/marketing/MedMatchBookingFloat.tsx` |
| `??` | `src/components/marketing/MedMatchPanelHero.module.css` |
| `??` | `src/components/marketing/MedMatchPanelHero.tsx` |
| `??` | `src/components/marketing/SearchFilters.tsx` |
| `??` | `src/components/yodaara/IndiaBookingFloat.tsx` |
| `??` | `src/components/yodaara/IndiaDisclosure.tsx` |
| `??` | `src/components/yodaara/IndiaEarlyStory.tsx` |
| `??` | `src/components/yodaara/IndiaPanelExplorer.tsx` |
| `??` | `src/components/yodaara/IndiaTextPassages.tsx` |
| `??` | `src/components/yodaara/MaterialIcon.tsx` |
| `??` | `src/components/yodaara/RegionBackLink.tsx` |
| `??` | `src/components/yodaara/RegionFratImage.tsx` |
| `??` | `src/components/yodaara/RegionShell.tsx` |
| `??` | `src/lib/generated/india-shop-catalog.json` |
| `??` | `src/lib/generated/yodaara-material-symbols.json` |
| `??` | `src/lib/india-genetic-tests.ts` |
| `??` | `src/lib/shop-filters.ts` |

### Protected-file integrity snapshot

These protected files had no Git diff against HEAD at handoff time. Hashes allow a transferred checkout to be compared without guessing from screenshots.

| File | SHA-256 |
| --- | --- |
| `src/components/yodaara/IndiaHero.tsx` | `bcf9904aae53ec756fce091a94e9a60b68da5d301877e3dda2394c3cd780fda7` |
| `src/lib/yodaara/content.ts` | `fe808ca45bc299d34cce65886b053aba6a73b16abbe54d14ba286eac9131f2e3` |
| `src/lib/faq-data.ts` | `49876c6e19454927ab2ca908a25a5354a396dfe8139e90331e7c747bdd3530fd` |
| `src/app/globals.css` | `c24686b513451156343fb88b2e5b6517adf5f8638f7f67c63137d6ee8577cee5` |
| `src/components/marketing/usa/MedMatch.tsx` | `45530280ee334367bff211eb0ee2048bd7b13c80e38d34d7f94a68d013d38295` |

### All output filenames present at handoff

This complete filename index includes intermediate versions as well as final evidence; use section 11 to choose authoritative final screenshots.

- `MRYODA-CODEX-FULL-HANDOFF-2026-10-12.md`
- `YODAARA-DESIGN-MEMORY.md`
- `explore-catalog-desktop.jpg`
- `explore-catalog-final.jpg`
- `explore-catalog-mobile.jpg`
- `explore-catalog-tablet.jpg`
- `explore-genetic-mobile.jpg`
- `explore-genetic-search-mobile.jpg`
- `explore-genetic-tab-final.jpg`
- `explore-genetic-tablet.jpg`
- `explore-search-filters-final.jpg`
- `explore-search-final.jpg`
- `explore-search-mobile.jpg`
- `explore-tests-tablet.jpg`
- `india-catalog-source-audit.csv`
- `india-early-family.webp`
- `india-frat-family.webp`
- `medmatch-booking-near-hero.jpg`
- `medmatch-clean-panel-floating-desktop.jpg`
- `medmatch-floating-phone.jpg`
- `medmatch-floating-with-price-desktop.jpg`
- `medmatch-floating-with-price-phone.jpg`
- `medmatch-hero-price-desktop.jpg`
- `medmatch-hero-price-phone.jpg`
- `medmatch-main-panel-moved.jpg`
- `medmatch-panels-below-hero.jpg`
- `medmatch-priced-floating-final.jpg`
- `medmatch-product-hero-desktop.jpg`
- `medmatch-product-hero-phone.jpg`
- `yodaara-booking-tablet.jpg`
- `yodaara-checkout-desktop.jpg`
- `yodaara-checkout-initial-membership.jpg`
- `yodaara-checkout-initial-phone.jpg`
- `yodaara-checkout-no-product-icons.jpg`
- `yodaara-final-checkout-clearance.jpg`
- `yodaara-final-checkout-phone.jpg`
- `yodaara-final-home-clearance.jpg`
- `yodaara-final-support-phone.jpg`
- `yodaara-floating-booking-phone.jpg`
- `yodaara-floating-centered-desktop.jpg`
- `yodaara-floating-centered-phone.jpg`
- `yodaara-image-prompts.json`
- `yodaara-india-design-audit.html`
- `yodaara-india-design-review.html`
- `yodaara-india-desktop.jpg`
- `yodaara-india-final-audit.html`
- `yodaara-india-phone.jpg`
- `yodaara-membership-phone.jpg`
- `yodaara-panel-desktop.jpg`
- `yodaara-panel-tablet.jpg`
- `yodaara-redesign-early.jpg`
- `yodaara-redesign-frat.jpg`
- `yodaara-redesign-phone.jpg`
- `yodaara-signs-icons-phone.jpg`
- `yodaara-signs-icons.jpg`

---

**End-of-day state:** implementation complete for the requests in this conversation; handoff created for continuation. Local and uncommitted. The next task starts from this final state, not from the first audit or the base commit alone.
