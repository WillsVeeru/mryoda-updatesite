# Find Doctors: Functional Flow and User Journeys

**Product:** Mr. Yoda website  
**Prepared:** 14 December 2026  
**Version:** 1.0  
**Basis:** Current repository implementation; source review, without browser execution.

## 1. Purpose and scope

Help a patient find a suitable doctor, choose a consultation, book for themselves or a family member, and manage the appointment afterward. This document describes the current screens, the user journeys between them, validation rules, and integration work still needed.

The scope includes discovery, specialties, doctor listing and profile, consultation scheduling, patient selection, report sharing, checkout, confirmation, and My Appointments. “User flow” here means the patient and family booking journey. Provider, administrator, pharmacy, and diagnostics workflows are outside this document.

The current experience is a frontend prototype with fictional doctors, sample patients, generated availability, and simulated payments. UI wording such as “verified” or “secure payment powered by Razorpay” does not establish a connected verification or payment service.

## 2. Users and goals

| User | Goal | Successful outcome |
| --- | --- | --- |
| Patient booking for self | Find appropriate care and a convenient consultation | Appointment confirmed for the correct doctor, mode, and patient |
| Family member or caregiver | Arrange care for a relative | Correct family member selected and authority acknowledged |
| Returning patient | Review or manage existing consultations | Find appointment, access relevant details, reschedule, cancel, or book again |

The standalone flow uses sample account details. It does not demonstrate a complete sign-up, sign-in, or OTP journey. Authentication requirements before booking need a separate product decision.

## 3. End-to-end flow

```mermaid
flowchart TD
    A[Open Find Doctors] --> B{Discovery method}
    B --> C[Search with city]
    B --> D[Choose a specialty]
    B --> E[Choose a health concern]
    B --> F[Browse all specialties]
    F --> D
    C --> G[Doctor listing]
    D --> G
    E --> G
    G --> H{Next action}
    H --> I[View doctor profile]
    H --> J[Book consultation]
    I --> J
    J --> K{Consultation type}
    K --> L[In-clinic: choose date and time]
    K --> M[Standard: choose audio or video, date and time]
    K --> N[Priority: choose audio or video; call expected within 4 hours]
    L --> O[Select patient or add family member]
    M --> O
    N --> O
    O --> P[Optionally select or upload reports]
    P --> Q[Acknowledge authority for selected patient]
    Q --> R[Review checkout, offers, payment method and terms]
    R --> S{Simulated payment result}
    S --> T[Success: booking confirmation]
    S --> U[Failure: retry from checkout]
    S --> V[Pending: await verification]
    T --> W[My Appointments]
    V --> W
    W --> X[Consultation access or clinic details]
    W --> Y[Manage appointment or book again]
```

This diagram describes the available branches; it is not evidence of live payment processing, doctor dispatch, or consultation delivery.

## 4. Screen-by-screen functional flow

The public entry route is `/find-doctors/`. It embeds the standalone care-flow pages. The filenames below identify the internal screens, rather than separate top-level application routes.

| Step and screen | What the user sees and does | Next screen or outcome |
| --- | --- | --- |
| 1. Find Doctors — `find-doctors.html` | Choose city; enter a search; browse featured specialties; select a concern such as fever, headache, joint pain, or skin concerns | Doctor listing for the selected specialty, or All Specialties |
| 2. All Specialties — `all-specialties.html` | Search specialties, choose a specialty filter, sort featured or alphabetically, and select a specialty | Doctor listing |
| 3. Doctor Listing — `doctor-listing.html` | Review doctor cards, adjust available filters and sorting, inspect consultation types and availability | View profile or proceed directly to booking |
| 4. Doctor Profile — `doctor-profile.html` | Review specialty, qualifications, experience, languages, rating, clinic address, estimated travel, fee, and next availability; open directions | Continue to booking, or return to listing |
| 5. Appointment Booking — `appointment-booking.html` | Choose an offered consultation type; select schedule for standard or clinic care; choose audio/video for remote care; optionally give consultation reason and notes | Continue to patient selection after valid schedule or priority selection |
| 6. Patient Selection — `patient-selection.html` | Select self or a family member; add a family member; optionally select existing reports or upload files; acknowledge authority | Continue to payment |
| 7. Checkout and Payment — `checkout-payment.html` | Review doctor, patient, appointment and total; apply/remove coupon; view membership options; select payment method; acknowledge terms | Open simulated payment outcome dialog |
| 8. Booking Confirmation — `booking-confirmation.html` | View booking ID and details, copy ID, add calendar event, download receipt, and read preparation guidance | My Appointments or return to discovery |
| 9. My Appointments — `my-appointments.html` | Search and filter appointments; inspect payment and consultation status; use actions allowed for the appointment | Access details, manage booking, inspect documents, or book again |

Checkout has three progress stages: Appointment, Patient, and Payment. Completed stages link back for changes.

### Discovery behavior to clarify

The home search field says “Search doctor or specialty,” but the current handler matches specialty text. An unmatched term falls back to Cardiology, and a blank term selects the first specialty. Doctor-name search should therefore be treated as a product requirement to implement and verify, rather than a confirmed capability of this entry search.

The fixture contains five Hyderabad doctors. The city selector also lists Bengaluru, Chennai, Mumbai, and Delhi; their presence does not establish provider coverage in those cities. The specialty catalogue contains 24 options, with 12 initially featured on the landing page.

## 5. Consultation branches

| Rule | In-clinic | Standard remote | Priority remote |
| --- | --- | --- | --- |
| Internal mode | `Clinic` | `Online` | `Priority` |
| User-facing intent | Visit the clinic | Scheduled audio or video consultation | Audio or video call expected within four hours |
| Schedule | Select available date and time | Select available date and time | Current-day request; scheduled slot controls are hidden |
| Call preference | Not applicable | Video or audio | Video or audio |
| Prototype consultation fee | INR 500 | INR 800 | INR 1,200 |
| Preparation | Review address and allow registration time | Prepare phone, camera/microphone and internet | Remain available for the expected call window |
| Appointment action | Clinic details and directions | Consultation access | Priority consultation information/access |
| Changes | Subject to prototype change rules | Subject to prototype change rules | Contact support message replaces self-service changes |

Only types offered and available for the selected doctor can be selected. These prices and the four-hour expectation are prototype settings, not confirmed operational commitments.

## 6. User journeys

### Journey A: Book a scheduled remote consultation for self

1. Open Find Doctors and choose a specialty or mapped health concern.
2. Review matching doctors and open a profile if more information is needed.
3. Select Book consultation or Continue to booking.
4. Choose standard remote consultation and audio or video preference.
5. Choose an available date and time in IST; optionally select a consultation reason.
6. Continue to patient selection and choose self.
7. Optionally attach relevant reports, then acknowledge patient details and authority.
8. Review checkout, optionally apply a coupon, select a payment method, and acknowledge terms.
9. Select simulated payment success to reach confirmation.
10. Open My Appointments to review consultation access and appointment details.

### Journey B: Book an in-clinic consultation for a family member

1. Find a doctor offering in-clinic consultations.
2. Review clinic location, directions, available consultation type, and fee.
3. Choose an available date and time.
4. Select the family member, or add a name, relationship, and age.
5. Review that person's reports and optionally attach relevant files.
6. Acknowledge authority to arrange the consultation and complete simulated checkout.
7. Review confirmation and calendar details.
8. Use My Appointments to open clinic details and directions before visiting.

### Journey C: Request a priority specialist consultation

1. Find a doctor with available priority consultation.
2. Choose priority consultation and audio or video preference.
3. Review today's request date and the expected four-hour call window.
4. Select patient, optional reports, and required acknowledgement.
5. Complete simulated checkout and review confirmation.
6. Monitor My Appointments. For changes, use the displayed support guidance; this prototype does not complete a support handoff.

### Journey D: Manage an existing appointment

1. Open My Appointments and use status, family, or search controls to locate the booking.
2. For an upcoming standard or clinic appointment, choose Reschedule or Cancel.
3. If changes are allowed, enter a reason. For rescheduling, also choose a valid new date and slot.
4. Confirm the change and review the updated appointment.
5. For pending payment, choose Check status. The prototype offers simulated confirmation.
6. For a completed remote consultation, open its summary/prescription and download the available PDF.
7. Choose Book again to return to the doctor's profile and begin another booking.

## 7. Validation and recovery

| Condition | Current behavior or rule | User recovery |
| --- | --- | --- |
| No specialties match | Empty-state message | Change search or specialty filter |
| No appointments match filters | Empty-state message | Change search or appointment filters |
| Doctor/type unavailable | Booking disabled or unavailability message shown | Choose another doctor or supported type |
| Selected date has no slots | No-slots message; continuation blocked | Select another date or doctor |
| Past or too-near same-day slot | Same-day generated slots must be more than 30 minutes ahead | Select an available later slot |
| Date changes | Selected scheduled time is cleared | Choose a slot on the new date |
| Standard/clinic schedule incomplete | Continue remains disabled | Select a valid date and slot |
| Patient acknowledgement missing | Continue to payment remains disabled | Confirm patient details and authority |
| New family member | Name required; age allowed from 0 to 125; relationship selected | Correct required fields |
| Unsupported report | PDF, JPG, JPEG, or PNG accepted, up to 10 MB per file; invalid files skipped | Choose an accepted file |
| Invalid coupon | Error message | Correct or remove the code |
| Terms not acknowledged | Payment action disabled | Acknowledge booking terms |
| Payment fails | Failure message; retry allowed | Retry simulated payment |
| Payment pending | Pending record created; repeat payment blocked in the current checkout | Check status in My Appointments |
| Confirmation opened without stored booking | No-confirmed-booking message | Start booking |
| Change requested less than 30 minutes before start | Self-service cancellation/rescheduling blocked | Review displayed guidance |
| New reschedule time too soon | Must be at least five hours ahead and use an available 10-minute slot | Select a valid later slot |
| Change reason missing | Reason required, maximum 255 characters | Enter a reason |
| Priority change requested | Support guidance displayed | Contact support outside the demonstrated flow |

The change rules above come from demo behavior. Refund eligibility, refund amounts, real provider restrictions, and final cancellation policy are not configured as a production policy.

## 8. State and information carried between screens

| Information | How it supports the user journey |
| --- | --- |
| City and specialty | Discovery context and listing selection |
| Doctor ID and consultation mode | Selected provider, offered types, and fee |
| Date, time, and remote call preference | Scheduled appointment or priority request |
| Consultation reason and report preference | Context collected before patient selection |
| Patient ID and selected reports | Correct care recipient and optional supporting records |
| Coupon and discount | Checkout price summary |
| Booking ID, amount, payment status and appointment status | Confirmation and appointment management |

Drafts, patient records, appointments, and confirmation use browser session storage. Uploaded demo report files can use IndexedDB. This does not provide a server-side patient record or reliable continuity across devices and browser sessions. The visible notes field should not be assumed to reach a clinician: the current booking continuation handler explicitly saves reason and report preference, but does not save that textarea's value.

## 9. Current implementation and remaining decisions

| Area | Current implementation | Work or decision needed for a production flow |
| --- | --- | --- |
| Identity | Sample patient and account data | Define authentication, account ownership, and family authority |
| Providers | Fictional profiles and illustrative portraits | Connect verified provider records and actual coverage |
| Availability | Generated slots and fixture availability flags | Integrate schedules, slot holds, and booking-time revalidation |
| Payments | Success/failure/pending simulation | Connect payment processing, verification, reconciliation, and duplicate protection |
| Checkout membership | Initial and Premium options displayed | Connect membership selection to totals, purchase, and benefit entitlement |
| Consent and reports | Patient acknowledgement and optional local report selection | Confirm separate report-sharing consent behavior and server-side access/storage |
| Consultation notes | Input visible; save not demonstrated by continuation handler | Persist and deliver notes with the consultation |
| Remote care | Access UI and demo interactions | Connect actual audio/video service, joining rules, and clinician workflow |
| Priority request | Four-hour expectation shown | Define dispatch, operating hours, missed-call handling, and escalation |
| Appointment changes | Local demo updates and validation | Confirm business policy, provider acceptance, and refund processing |
| Documents | Generated sample receipts and prescription previews | Connect authoritative receipts and clinician-issued records |
| Notifications | Confirmation page and calendar export | Define and implement booking, reminder, change, and payment notifications |

## 10. Review scenarios

Use these scenarios to review the flow with product, design, and engineering. They are proposed acceptance checks; they have not been executed as part of this document.

1. Discover a doctor through specialty, concern, and search; review unmatched and blank search behavior.
2. Complete self and family bookings, including adding a family member.
3. Verify each offered consultation type, fee, call preference, and availability state.
4. Change date or mode and confirm stale slot selections cannot continue.
5. Select different patients and confirm report choices and acknowledgement correspond to the selected person.
6. Test accepted, oversized, and unsupported report uploads.
7. Apply and remove a coupon; check totals at booking, checkout, and confirmation.
8. Review membership selections and verify that displayed benefits and payable totals match actual behavior.
9. Exercise success, failure, and pending payment branches; check pending payment does not invite duplicate payment.
10. Verify confirmation ID, patient, doctor, mode, schedule/window, amount, calendar, and receipt.
11. Review cancellation and rescheduling at time boundaries, with missing reason and unavailable slots.
12. Review priority support guidance and completed remote prescription eligibility.
13. Review mobile filter controls, keyboard navigation, labels, dialog focus, and close behavior.
14. Review missing session state and direct entry to intermediate steps.

## 11. Source references

All paths are relative to the repository root. Function names are supplied as locators for future maintenance.

- `src/app/find-doctors/page.tsx`: public Find Doctors entry.
- `src/components/marketing/CareFlow.tsx`: embedded flow, step navigation, and account routing.
- `public/care-flows/app.js`: page map; `wireSearch`; `start`; `renderLiveDoctorProfile`; `ensureBookingSchedule`; `ensureReportUpload`; `checkout`; `confirmation`; `appointments`; availability helpers; checkout and feedback enhancements.
- `public/care-flows/demo-consultations.js`: audio/video selection, priority request behavior, uploaded report storage, appointment changes, payment status simulation, and prescription previews.
- `public/care-flows/site-integration.js`: communication between standalone flow screens and the application shell.

This document describes the reviewed source as of the preparation date. Browser behavior, responsive layout, live service integrations, and production policy require separate verification.
