# Yodaara India — design memory

Updated 12 October 2026. This records the user's final decisions from the design review and is intended for Joey and the next terminal/Codex review. These newer decisions supersede conflicting presentation instructions in the original brief or older handoff sections.

## Latest decision: no repeated decorative eyebrows

The user dislikes the long uppercase eyebrow lines above every section title. They make the design feel repetitive and crowded. Remove decorative section eyebrows across the five India Yodaara pages. Keep the existing main home hero (`IndiaHero.tsx`) entirely unchanged. Do not restore the eyebrows just because they appear in Joey's original brief.

This is a user-approved presentation exception to the verbatim-copy rule. The original content data and brief are retained. Other copy must remain verbatim. Functional labels still belong in the UI: form labels, checkout steps, prices, product names in an order summary, test/category counts, action controls and the membership benefit. Do not mistake these for decorative eyebrows.

## Other approved decisions

- India only; USA pages keep their original content, layout and images.
- Keep existing fonts, brand colours, `.ybtn-*` button styles and `IndiaHero.tsx`.
- Use a clean, premium, restrained presentation with varied section layouts, generous spacing and natural scrolling. Avoid endless equal-weight text cards, pinned word-by-word text and decorative icon clutter.
- Keep all test names/details accessible. Show the 21 tests by category with simple disclosure, a clear selection summary, soft checked states and a visible rounded 12px progress rail.
- Use Google Material Symbols sparingly for useful actions. In “Signs parents often notice first”, replace the six numbered markers with meaning-specific Google icons using the existing brand rainbow gradient. The signs text and original hero icons stay unchanged.
- Replace the India clay FRAT picture and early-years clay video with warm natural-light Indian family photographs matching the hero's visual style. Keep the founder's story video.
- Checkout starts with back navigation and a three-step progress rail; remove the large page heading, eyebrow and introductory paragraph. Use 10px rounded progress bars with a full highlighted active step.
- Checkout has comfortable form spacing, a readable light order summary and an Initial membership benefit card using the existing deep-green membership theme, original `/membership/card-texture.webp` background and Tenor Sans tier typography. Never use the Yodaara orange or Premium bronze theme for Initial. Its wording stays exactly: “Includes 12 months of Mr Yoda Initial Membership.”
- Place “NABL / CAP”, “Doctor reviewed” and “Private” as plain text below the authorisation note, outside the order summary; no coloured badge backgrounds.
- Keep both panel and checkout summary cards light (cream/paper with dark ink), never charcoal. The included Initial membership card is the explicit exception and uses its established green theme. Preserve the existing primary button brand-gradient hover animation.
- On the India homepage, show a floating “Book Autism Decoder Panel” button only after the main hero scrolls out of view. Do not show a price or a full-width strip. Centre the floating pill on the viewport using equal left/right insets and automatic margins at every width. Keep it clear of callback/support controls on phones.
- Remove product icons beside all India checkout product titles (Autism Decoder Panel, FRAT and free screening call), including the order summary. Use the freed space for the title and details. Keep USA product icons unchanged.
- Back controls should preserve entered details between checkout steps. All 21 selected tests must lead to the full panel checkout with membership, not a custom-panel quote.
- No new marketing copy without user approval. Back-navigation labels and removal of the specified checkout introduction/section eyebrows were explicitly authorised in this review.

## Note for Joey

The user explicitly chose to suppress the repeated eyebrow lines outside the existing main hero. This is a design preference, not a request to rewrite the supporting content. Please keep this decision when reviewing the India pages or supplying future content.

## Review coverage

Routes: `/yodaara`, `/yodaara/panel`, `/yodaara/frat`, `/yodaara/get-started`, `/yodaara/checkout`. Check India at 1440, 1024 and 390px, plus USA isolation. The work remains local; it has not been deployed or committed. Checkout and callback integrations remain prototypes as documented in the original handoff.

## Final responsive audit — 12 October 2026

- Rechecked the five India routes at 1440, 1024 and 390px. Homepage booking pill is centred with zero measured horizontal offset. No document overflow or floating-control collisions remain in the checked views.
- Phone checkout step labels must fit completely; retain the current smaller progress labels and tighter number/label spacing.
- The checkout bottom bar is measured with ResizeObserver. Support controls sit 16px above its actual height, including custom-panel text and safe-area padding. Footer padding also reserves the bar height.
- Homepage footer reserves space for the floating booking action so accreditation marks remain readable at the page end.
- When the support form opens, remove the hidden back-to-top control from layout and cap the form height so its top clears the site header. Keep the form scrollable on short screens.
- These layout hooks apply only to India on the five audited routes. No content, hero, palette, font-family or button-style changes in this final audit. USA checks at all three widths retained the original layout hooks and product icons.
- Production build and TypeScript passed. Existing lint findings in Chrome and CheckoutFlow match the pre-audit baseline; none were added by this audit.
