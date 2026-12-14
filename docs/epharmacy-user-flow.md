# ePharmacy: Functional Flow and User Journeys
Prepared: 14 December 2026. Based on current repository source review.

## What the user wants to achieve

Find medicines or start with a prescription, review the order, choose delivery and payment, and manage the order afterward.

## Who uses this flow

**Customer:** searches and buys medicines.

**Patient or caregiver:** orders from a prescription and supplies patient details.

**Returning customer:** tracks, changes, cancels, returns, or reorders medicines.

## Current implementation status

The current experience runs largely in the browser with sample medicines, local account/order state, and demonstration workflows. OTP verification accepts any six digits. Prescription review selects predefined medicines after a timer. Placing an order creates a local order without confirming a payment with a gateway.

## Scope and evidence

Based on repository source review on 14 December 2026; user journeys were not executed in a browser. Delivery promises, consult turnaround, return windows, and refund timelines below describe prototype behavior or displayed copy and require business confirmation.

## 1. Set delivery location

Enter a pincode or use location detection. Review delivery coverage and express availability.

## 2. Find medicines

Browse categories or search by medicine name or salt. Alternatively, start with prescription upload.

## 3. Review and add to cart

Inspect medicine details, add items, and adjust quantities. Review optional pricing choices and coupon.

## 4. Resolve prescription needs

For prescription items, attach a prescription or request a free doctor consult. Review patient details on the upload path.

## 5. Complete checkout

Provide recipient/address, serviceable pincode, delivery slot, payment choice, and update preference. Log in when placing the order.

## 6. Place and confirm order

The prototype creates an order ID, clears the cart, and shows confirmation with Track Order and Continue Shopping.

## 7. Manage the order

Open My Orders for details, tracking, invoice, eligible delivery changes, cancellation, return request, or reorder.

## Journey A: browse and buy

1. Open ePharmacy and check the delivery pincode.

2. Search by medicine name or salt, or choose a category.

3. Refine the catalogue using prescription/OTC, price, and available facets or sorting.

4. Review medicine details and add items to cart.

5. Adjust quantities and review the bill and coupon.

6. If any item needs a prescription, upload one or request a doctor consult.

7. Complete address, slot, and payment details; log in when prompted.

8. Place the local demo order and open tracking.

## Journey B: order using a prescription

1. Open the Upload Prescription page.

2. Select a file and enter patient name and a valid 10-digit mobile number.

3. Submit for the displayed pharmacist-review step.

4. The prototype advances after about 2.5 seconds and shows predefined items.

5. Review the items and choose Add to cart.

6. Prescription filename carries into the cart; continue through normal checkout.

## Prescription and consultation branch

The checkout checks whether at least one cart item has a prescription flag. If so, an attached prescription filename or a requested doctor consult satisfies the current frontend gate. Requesting a consult displays an expected call within 30 minutes. A real clinician review, prescription decision, and dispensing approval are not demonstrated.

## Login behavior

Placing an order requires login. The mobile form collects a number; a six-digit OTP form follows, with a 30-second resend timer. The local verification handler checks only that six digits were entered. This needs a real authentication service.

## Address and delivery

Recipient name, house/flat number, street/area, and valid six-digit pincode are required. Delivery coverage uses an explicit Hyderabad pincode list. Express delivery uses a smaller list; a valid but unsupported express pincode requires another slot. Location detection may use browser geolocation and external reverse-geocoding services.

## Payment choice

The flow includes card, UPI-related choices, Razorpay selection, and Cash on Delivery. COD is blocked above INR 2,500. Card entry has frontend validation. Selecting Razorpay displays feedback; order placement does not wait for a verified gateway payment response. Payment failure/pending recovery must be designed and integrated.

## Prototype bill calculation

Medicine subtotal + delivery + optional Prime fee - Prime discount - coupon discount.

**Delivery:** INR 49, waived at subtotal INR 499 or with Prime.

**Prime:** INR 999 fee; 10% subtotal discount capped at INR 1,000.

**YODA10:** 10% subtotal discount capped at INR 150.

**Generic toggle:** uses generic prices in the estimate; actual substitution needs a separate verified approval process.

## Required checks and recovery

**Empty cart:** add medicines.

**Missing address or invalid pincode:** correct fields.

**Area not served:** use a supported address.

**Express unavailable:** select another slot.

**Prescription missing:** upload or request consult.

**Card details invalid:** correct them or choose another method.

**Logged out:** complete demo login and resume placement.

## Upload handling needs verification

The reviewed prescription handlers retain filenames and check file presence. Do not assume that MIME/type, size, malware screening, secure upload, or prescription authenticity checks are implemented end to end.

## Confirmation and My Orders

Order creation stores selected medicines, total, delivery slot, payment label, prescription status, recipient/address, and update preference. Confirmation shows an order ID and offers Track Order or Continue Shopping. My Orders opens order detail, progress, delivery information, and invoice preview/download.

## Change delivery details

The change form can update recipient, address, pincode, slot, and update preference. Edits are allowed only before tracking step 3, provided the order is not delivered, cancelled, or return-requested. Address and express-service checks run again. Actual carrier updates require integration.

## Cancel an order

Choose cancellation, select a reason, and confirm, or keep the order. The UI describes cancellation before out-for-delivery. The cancellation handler updates local status and refund text; production must enforce eligibility on the server as well. COD shows no payment to refund. Prepaid copy states 3-5 working days; no refund transaction is demonstrated.

## Request a return

The return form requires a reason, such as wrong medicine, damage, or expiry. Submission sets Return Requested and displays pickup/refund text. Copy describes unopened original packaging within seven days of delivery and refund after quality check. The handler does not demonstrate reliable delivery-age eligibility or an actual pickup/refund service.

## Reorder and unavailable items

Reorder matches previous medicine names to the current catalogue, adds matching quantities to cart, and reports items that are no longer available. The customer must review the new cart, prices, prescription requirements, delivery details, and checkout again.

## Review scenarios

1. Complete catalogue and prescription-first journeys.

2. Try medicine-name and salt searches, filters, and empty results.

3. Test mixed prescription/OTC carts, quantity changes, and reorder misses.

4. Test required address fields, invalid/unsupported pincodes, and express limits.

5. Test consult-request and uploaded-prescription paths.

6. Test login/resume, card validation, COD limit, coupon, Prime, and delivery totals.

7. Verify confirmation, invoice, progress, and saved-address behavior.

8. Test edits, cancellations, and returns at eligibility boundaries.

9. Test mobile layout, keyboard use, back navigation, and storage failure.

## Integrations and decisions

**Identity:** real OTP delivery, verification, sessions, and account ownership.

**Catalogue:** live medicines, stock, prices, and order quantity limits.

**Clinical review:** secure prescription upload, pharmacist workflow, clinician consult, and approval before dispensing.

**Substitution:** verified equivalent products and explicit customer approval.

**Payments:** gateway results, COD policy, reconciliation, retries, and refunds.

**Fulfilment:** serviceability, slots, packing, courier events, and tracking.

**Policy:** enforce cancellation/return eligibility and confirm timelines.

**Communication:** operational WhatsApp/SMS/email notifications.

## Data and limitations

Cart, login flag, user phone, orders, coupon, saved addresses, and location are stored under mryoda-state-v1 in browser localStorage. This is not a server account/order record. The upload flow retains a filename rather than demonstrating secure document delivery to a pharmacist. Displayed tracking, invoice, refund, and consult messages do not prove connected services.

## Source references

Public entry: src/app/epharmacy/page.tsx. Account order/tracking routes embed the same flow. Primary source: public/care-flows/epaharmacy.html, including renderCatalog, cartOrderMissing, placeOrder, submitOrder, verifyOtpLogin, submitRxOrder, advanceRxReview, billSnapshot, orderEditable, cancellation/return, reorder, and state handlers. Wrapper: src/components/marketing/CareFlow.tsx.

## Diagram

The branching diagram is included on page 3 of the companion PDF. Page 2 retains the step-by-step content flow.
