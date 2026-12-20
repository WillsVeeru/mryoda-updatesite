# Product feedback implementation

Work through the nine items in order. A checked item requires implementation and verification; keep data approvals separate.

1. **Search — implemented, clinical mapping pending.** Both doctor landing pages and the embedded specialty search use one matcher. Search indexes existing specialties, visible doctors, tests (including markers), medicines (including ingredients), symptoms and conditions. Unknown searches offer a General Physician. Doctor names open the matching profile. Test, medicine and concern searches offer a General Physician consult; they do not infer a diagnosis. Catalog index regenerates during prebuild (`npm run care:search` for development). Praveen's approved symptom/condition/test/medicine-to-specialty routing has not been supplied. Do not represent current GP routing as clinical sign-off.
2. **Listing filters — implemented and verified.** One specialty-and-city provider pool feeds the cards, count and empty state. Specialty selections carry their context in the URL; explicit URLs override saved selections, and known specialty names are normalized. Clearing optional filters keeps the selected specialty and city. Counts report the actual number of cards. Empty specialties do not borrow doctors from another specialty: the current catalog has no neurologists, so Headache → Neurology shows zero results and a specific empty state. This checks the existing concern link; Praveen's clinical mapping approval remains pending under item 1.
3. **Emergency notices — implemented and verified.** The landing page shows a Call 108 reminder. A required safety check popup guards listing/profile/booking pages even when someone skips search and selects a specialty: Yes or Not sure shows the emergency notice and blocks booking; No permits the current consultation flow and hides the routine reminder on subsequent doctor and booking pages. The shared detector catches red-flag phrases in search, symptom query parameters and consultation notes. On the appointment page, notes describing symptoms or a concern are required. Red-flag notes show an inline Call 108 warning in the same card and disable Continue; editing the notes to a different concern can clear that local block without returning to the landing page. Direct navigation to patient selection while the notes block is active returns to the appointment page. Session-only flags carry the block and safety-check answer through reloads and embedded/native doctor pages; raw symptom text is not stored by the guard. A new non-red-flag search resets the check for a new concern. Existing appointment records remain accessible. Self-report and phrase matching are safeguards, not diagnostic or comprehensive triage systems.
4. **Registration numbers — demo implementation complete; provider verification pending.** Every fictional doctor has a distinct `DEMO-TG-` number and a council label on the listing, profile, sample prescription preview and PDF. The white profile summary card lists that doctor's consultation types below a divider, with dot separators. The PDF generator rejects missing numbers. The sample prescription states that it is not valid for dispensing, and demo records cannot be sent to medicine ordering. Replace the demo values with each real clinician's verified registration number and council before launch; this is not yet production compliance. [Telemedicine Practice Guidelines, section 3.2.5](https://egazette.gov.in/WriteReadData/2020/219374.pdf#page=37).
5. **V2 plus two V1 blocks — pending.** Use V2, restoring “Start with how you feel” and reports/genetic insights with consent.
6. **Connected care links — pending.** My Health flags → relevant consult; tests → consult; Rx without prescription → consult; MedMatch members → gene check on product and cart. Requires approved mapping and real membership/gene-result state.
7. **Homepage entry points — pending.** Search below hero; compact care block after memberships; preserve genes and blood hero.
8. **Grouped navigation — pending.** Tests, Care (Consult a doctor, Medicines), My Health.
9. **Shared components and account destinations — pending.** Fix embedded product links, migrate doctor/pharmacy UI onto main components, replace icon-name text, unify typography. Keep appointments, prescriptions and medicine orders in My account.

Search emergency references: [National Health Mission ambulance services](https://nhm.gov.in/nammamihaan/index1.php?lang=1&level=2&lid=189&sublinkid=1217), [NHS stroke symptoms](https://www.nhs.uk/conditions/stroke/symptoms/), [NHS heart attack symptoms](https://www.nhs.uk/conditions/heart-attack/). Phrase matching is an entry-point safeguard, not a clinical triage service.

## Item 1 validation

- `npm run test:care-search`: 5 tests passed, covering specialty aliases, provider identity, named tests and markers, brands and ingredients, GP fallback, empty input and emergency precedence.
- `node scripts/check-care-search.mjs`: passed on `/find-doctors/`, `/find-doctors/v2/`, `/care-flows/find-doctors.html` and `/care-flows/all-specialties.html`, at 1440px and 390px. Checked Enter submission, provider target, symptoms, named tests, medicine search, unknown-query GP links, emergency Call 108 and clearing stale results.
- TypeScript and ESLint checks passed for the updated implementation. Production build and deployment have not been performed.

## Item 2 validation

- `npm run test:doctor-listing`: passed at 1440px and 390px. Verified General Physician, Cardiology, Dermatology, Gynaecology, Neurology and Paediatrics against explicit provider IDs; counts match cards; Mumbai does not show Hyderabad providers.
- Checked URL precedence over saved selections, reload, canonical specialty names, invalid-specialty fallback, experience/gender/language filters, sorting, clear-all, the visible specialty dropdown on desktop and mobile, and the original Headache → Neurology entry point.
- Search regression tests (5), JavaScript syntax, targeted ESLint and diff whitespace checks passed. No new providers or clinical mappings were fabricated. Production build and deployment have not been performed.

## Item 3 validation

Placement update: doctor landing pages show one notice directly below the hero. When the main site hosts the embedded doctor flow, its native notice owns the presentation and the embedded duplicate is hidden; emergency detection and blocking remain active in both.

New entry points, including the hero specialty cards, carry `screen=1` so a prior “No” answer cannot silently skip the safety check on a new Cardiology visit. The embedded flow suppresses its own 108 banner whenever the main doctor page owns the notice, avoiding duplicate banners.

After a Yes or Not sure answer, the emergency warning remains visible through refresh. Its “Browse specialties for a different concern” link explicitly clears that session block, opens the version 1 landing page at its specialty section, and the next specialty selection repeats the safety check. Search remains available for a different concern as well.

The listing and profile breadcrumb Home links return to the current `/find-doctors/` landing page, including when the doctor flow is embedded in the main site.

- `npm run test:care-emergency`: desktop (1440px) and mobile (390px) checks cover notice order, consultation notes, blocked progression, listing/profile/booking/patient/payment direct routes and reloads, main-site/iframe state synchronization, symptom query parameters, and explicit new-search recovery.
- The required safety check is exercised from the Cardiology specialty card as well as direct booking URLs: No permits booking; Yes and Not sure show Call 108 and keep booking hidden.
- `node scripts/check-care-search.mjs`: all four search pages pass on desktop and mobile. `npm run test:doctor-listing` also passes on both widths.
- Shared search unit tests include chest pain, breathlessness, speech changes, face drooping, arm weakness and inability to lift an arm. TypeScript and targeted ESLint checks passed. Production build and deployment have not been performed.
