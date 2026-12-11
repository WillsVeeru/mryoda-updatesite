# Yodaara India: handoff for review (12 Oct 2026)

The India Yodaara pages were rebuilt on 12 Oct 2026 from Joey's content brief. The brief is in
`docs/yodaara-india/`: the original `Yodaara India Content updated.pdf` (13 pages), plus a text copy in
`yodaara-india-content.md` for reading in code tools. The work covers the landing page `/yodaara` and the
panel page `/yodaara/panel`. Each item was approved by the user one at a time. **Nothing is committed yet**:
all changes are in the working tree on branch `mryoda-design`.

Run it with `npm run dev` (port 3000). Open http://localhost:3000/yodaara with the region set to **India**
(header region switch, or `localStorage.mryoda_country = "India"`). USA (`"USA"`) keeps the original
Yodaara pages.

## Latest review decision — read this first (12 Oct 2026)

**For Joey and the next terminal review:** the user has explicitly removed decorative eyebrow lines above section titles throughout the India pages, except the existing main home hero. Do not reintroduce them from the original brief. The user finds repeated long uppercase lines crowded and visually distracting. Functional UI labels remain.

Read [the persistent project design memory](docs/yodaara-india/DESIGN-MEMORY.md) for the final design direction and exceptions to the earlier instructions below. The latest pass also replaces India clay visuals with natural-light family photography, uses compact category disclosures for the 21 tests, adds back navigation, simplifies checkout, uses light summary cards, adds a centred homepage booking float after the hero (no price or full-width strip), replaces the six signs-section numbers with brand-gradient Google icons, and presents the unchanged membership sentence in the existing Initial membership green textured card theme (including its Tenor Sans display type). The three checkout trust labels are plain text below the authorisation card, outside the summary. Product icons beside India checkout titles are removed for panel, FRAT and screening calls. Brand colours, fonts, button definitions, the main hero and USA presentation remain protected.

Final responsive audit: the five India routes were checked again at 1440, 1024 and 390px. Phone checkout step labels, support/bottom-bar clearance, footer clearance and support-dialog height were corrected. Content, the hero, button definitions and USA presentation remain unchanged. See the design memory for the required spacing behaviour.

## Do not change (the user's rules for this review)

- **Brand colours.** The Yodaara palette lives on `.yodaara-root` in `src/app/globals.css`:
  - ink `#2b2118`
  - cream `#faf5ec`
  - paper `#fffdf8`
  - cream-deep `#f2e7d5`
  - line `#e8dcc7`
  - orange `#e2561e`
  - accentink `#b03e10`
  - ink-soft `#75634e`

  Never take colours from a reference image.
- **Button style.**
  - `.ybtn-primary` in `globals.css` is a charcoal `#2b2118` pill with a cream label and no glow. On hover or focus, the brand rainbow (with a 20% cream veil) fades in and drifts (`ybtn-flow`), and the label turns ink. The contrast was measured at 14.5:1 at rest and at least 5:1 on hover.
  - `.ybtn-ghost` and `.ybtn-light` are unchanged.
- **Hero style.** Leave `src/components/yodaara/IndiaHero.tsx` as it is:
  - **Layout:** light cream hero, Poppins headline, Caveat handwritten note ("Understand their tomorrow better."), five icon tiles aligned to the text edge, and the Indian toddler photo (`public/yodaara/images/hero-child-in.jpg`).
  - **Breakpoints:** desktop xl, laptop lg at 55/44, and a photo band on top below lg.

## Copy rules

- Use Joey's copy **verbatim**. All India copy is in `src/lib/yodaara/content.ts` (the `*India` exports).
- The founder quote must not be edited (`founderIndia.quote`).
- FRAT stat 2 must never be shortened to "2 in 3 children improve" (Joey's rule).
- Spelling follows Joey: "Pediatrician", "authorisation", "behaviour", "programme".
- Don't add copy the brief doesn't have without asking the user.

## Design patterns the user approved (keep them consistent)

- **Plain and text-led.** The user removed decorative arcs, lines, the "Science for a brighter tomorrow" caps line, and the trust-strip icons. They also rejected an icon-heavy rebuild of "What your booking includes" with an emerald card.
- **Section heads:** the headline on the left, the body on the right, on a 2-column grid with `lg:gap-6`.
- **Alignment.** Grids use the same gap, so column edges line up across sections at 64 / 398 / 732 / 1066 px at 1440 wide. The body text starts where the third column starts. The user checks this closely.
- **Grounds.** Section backgrounds alternate cream and paper. The FAQ and the final band sit on white.
- **Cards.** Cards have no borders and no drop shadows; they are cream on paper or paper on cream.
- **Line breaks.** Use `text-balance` so no line ends on a lone word.
- **Phones.** 16 px gutters, one column, and full-width buttons.

## What was built

### Landing page `/yodaara`, India (items 1–15, all approved)

The page is `src/components/yodaara/HomeExperience.tsx`, which branches on `india`.

| # | Section | Component | Content |
|---|---|---|---|
| 1 | SEO + hero | `IndiaHero.tsx` (+ `app/yodaara/page.tsx` metadata) | `heroIndia` |
| 2 | Trust strip (text only) | `TrustStrip.tsx` | `trustIndia` |
| 3 | What your booking includes (plain cards + "+") | `BookingIncludes.tsx` | `bookingIndia` |
| 4 | 8 body systems (compact category disclosures) | `BodySystems.tsx` | `systemsIndia` |
| 5 | Membership callout | `MembershipCallout.tsx` | `membershipIndia` |
| 6 | Three ways to start (recommended card = charcoal) | `ThreeWays.tsx` | `waysIndia` |
| 7 | FRAT spotlight (stats, source, price, pregnancy band) | `FratSpotlight.tsx` | `fratIndia` |
| 8 | Why acting early (natural scroll, family photo, age disclosures) | `IndiaEarlyStory.tsx` | `whyEarlyIndia` |
| 9 | How it works | `HowItWorks.tsx` | `howIndia` |
| 10 | My Health (three-step timeline) | `MyHealthSection.tsx` | `myHealthIndia` |
| 11 | Founder story + video | `FounderStory.tsx`, `VideoDialog.tsx` | `founderIndia` |
| 12 | Specialists | `Specialists.tsx` | `specialistsIndia` |
| 13 | Signs | `SignsSection.tsx` | `signsIndia` |
| 14 | FAQ (Joey's 11) | shared `HomeFaq` | `YODAARA_FAQS` in `src/lib/faq-data.ts` |
| 15 | Final CTA band | `FinalCta.tsx` | `closingIndia` |

### Across the site

- **Request a callback.** `CallbackRequest.tsx` holds `CallbackDialog`, which is mounted in `app/yodaara/layout.tsx` and opened by a window event through `CallbackButton`. It also holds `CallbackFloat`: a glass "Request a callback" pill at the foot of the site's floating stack (`Fabs` in `components/marketing/Chrome.tsx`), on India `/yodaara` only. There is no backend yet.
- **Header.** On India `/yodaara` the header is light (`darkHero` in `Chrome.tsx`).
- **Yodaara checkout for India** (`CheckoutFlow.tsx`):
  - **Prices:** the screening call is **Free**, FRAT is ₹12,999 (was ₹14,999), the panel is ₹1,00,000, and a custom panel shows "Price confirmed by our team".
  - **Free screening call:** step 3 becomes "Confirm", with no payment step.
  - **Payment:** UPI, cards and netbanking.
  - **India details:** NABL / CAP badges and India authorisation copy.
  - **USA:** keeps its dollar prices, Apple Pay and HSA/FSA.
- **Prices elsewhere.**
  - The FRAT India price in `src/lib/catalog.ts` is now ₹12,999.
  - `RegionPrice.tsx` puts ₹ on `/yodaara/get-started` and `/yodaara/frat`.
- **Shared icons.** `LineIcon.tsx` holds the hand-drawn glyphs for the hero tiles. The Streamline plan can no longer download new Flex Line icons (403).

### Panel page `/yodaara/panel`, India

- **Item 16, done and approved:**
  - Joey's SEO.
  - The hero with a price card: ₹1,00,000, Book now (to `/yodaara/checkout?item=panel`), and Request a custom panel (to `#configurator`).
  - It lives in `PanelExperience.tsx` (`india` branch) and uses `panelHeroIndia`.
- **Items 17–25, not started:**
  - 17: Everything in one booking.
  - 18: Panel reach numbers.
  - 19: Every test, with Joey's test text.
  - 20: Custom panel request (uploads, OTP form, summary cards). `PanelConfigurator.tsx` still shows **$** prices in India.
  - 21: Membership included.
  - 22: What happens next.
  - 23: Trust badges.
  - 24: Panel FAQ.
  - 25: Final CTA band.

## Gotchas

- **GSAP fades.** Sections use `.gs-fade` (landing) and `.p-fade` (panel page). The reduced-motion branch calls `gsap.set(... { clearProps: "all" })`, which **wipes inline styles** on those elements. Put inline backgrounds on an inner layer.
- **Region switching.** Effects in `HomeExperience` and `PanelExperience` depend on `[india]`, because India and USA render different DOM. `WhyEarlyStory` is keyed by region.
- **Marquee.** The USA marquee code is null-guarded, so India (which has no marquee) runs cleanly.
- **Headless captures.** `~/Documents/mryoda-tools/dbg.mjs` takes these env vars: COUNTRY, WIDTH/HEIGHT, EMU=390x844, SCROLLTO, OFFSET, EVAL, REDUCE, FULL, PROFILE_DIR. Wrap an EVAL in a timeout: a throwing EVAL hangs the run.

## Open decisions (ask the user, don't guess)

- **EMI.** Joey's FAQ "Can I pay in instalments?" has no answer yet, so it is left out.
- **FRAT in pregnancy.** "Learn about FRAT in pregnancy" links to `/yodaara/frat` until a pregnancy page exists.
- **Quiz.** Joey's "Take the 2-minute quiz" has no quiz behind it, so the button books the free screening call instead.
- **Specialists.** Dr Garlapati Swetha, Dr Puja Grover Kapoor and others need written consent before they can be listed.
- **Images.** People in AI images must be Indian, in a natural daylight grade. Check details such as garbled text.
