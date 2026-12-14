from pathlib import Path

# Reuse the typography and page components of the approved team guide.
template = Path(__file__).with_name('build-flow-pdf.py').read_text(encoding='utf-8')
setup = template[:template.index("start(1,'Find Doctors")]
setup = setup.replace('find-doctors-user-flow.pdf', 'epharmacy-user-flow.pdf')
setup = setup.replace('Mr. Yoda - Find Doctors and User Flow', 'Mr. Yoda - ePharmacy and User Flow')
exec(compile(setup, __file__, 'exec'))
exec(compile(template[template.index('def node('):template.index('# Draw connectors first')], __file__, 'exec'))

reference = []
def content(title, text, y):
    reference.append((title, text))
    return section(title, text, y)

start(1,'ePharmacy and User Flow','A shared guide for product, design, engineering, and QA')
y=content('What the user wants to achieve','Find medicines or start with a prescription, review the order, choose delivery and payment, and manage the order afterward.',674)
y=content('Who uses this flow','<b>Customer:</b> searches and buys medicines.<br/><b>Patient or caregiver:</b> orders from a prescription and supplies patient details.<br/><b>Returning customer:</b> tracks, changes, cancels, returns, or reorders medicines.',y)
box(48,y,499,100,'How to read this guide','Page 2: step-by-step content flow. Page 3: branching user flow diagram. Page 4: browse and prescription journeys. Page 5: checkout rules. Page 6: order management. Page 7: review scenarios and integrations.')
y-=125
y=content('Current implementation status','The current experience runs largely in the browser with sample medicines, local account/order state, and demonstration workflows. OTP verification accepts any six digits. Prescription review selects predefined medicines after a timer. Placing an order creates a local order without confirming a payment with a gateway.',y)
content('Scope and evidence','Based on repository source review on 14 December 2026; user journeys were not executed in a browser. Delivery promises, consult turnaround, return windows, and refund timelines below describe prototype behavior or displayed copy and require business confirmation.',y)
end()

start(2,'The complete flow','Read from discovery through checkout and post-order management.')
steps=[('1. Set delivery location','Enter a pincode or use location detection. Review delivery coverage and express availability.'),('2. Find medicines','Browse categories or search by medicine name or salt. Alternatively, start with prescription upload.'),('3. Review and add to cart','Inspect medicine details, add items, and adjust quantities. Review optional pricing choices and coupon.'),('4. Resolve prescription needs','For prescription items, attach a prescription or request a free doctor consult. Review patient details on the upload path.'),('5. Complete checkout','Provide recipient/address, serviceable pincode, delivery slot, payment choice, and update preference. Log in when placing the order.'),('6. Place and confirm order','The prototype creates an order ID, clears the cart, and shows confirmation with Track Order and Continue Shopping.'),('7. Manage the order','Open My Orders for details, tracking, invoice, eligible delivery changes, cancellation, return request, or reorder.')]
y=677
for i,(title,body) in enumerate(steps):
    box(48,y,499,61,title,body)
    reference.append((title,body))
    if i<6: arrow(W/2,y-62,y-76)
    y-=78
para('Location and prescription checks also occur at checkout. Their display earlier does not replace final validation.',48,111,size=9,color=muted)
end()

start(3,'User flow diagram','Two entry paths merge into cart, checkout, and order management.')
# Connectors are drawn before boxes to keep labels and arrow ends clear.
edge([(298,675),(298,662),(161,662),(161,650)])
edge([(298,675),(298,662),(435,662),(435,650)])
edge([(161,615),(161,600)]);edge([(435,615),(435,600)])
edge([(161,560),(161,548),(298,548),(298,535)])
edge([(435,560),(435,548),(298,548),(298,535)])
edge([(298,503),(298,489)])
edge([(298,457),(298,445),(129,445),(129,432)])
edge([(298,457),(298,432)])
edge([(298,457),(298,445),(467,445),(467,432)])
edge([(129,389),(129,377),(298,377),(298,364)])
edge([(298,389),(298,364)])
edge([(467,389),(467,377),(298,377),(298,364)])
for top,bottom in [(330,315),(281,266),(232,217),(183,168)]:edge([(298,top),(298,bottom)])
edge([(298,134),(298,121),(171,121),(171,108)])
edge([(298,134),(298,121),(425,121),(425,108)])
node(188,705,220,30,'<b>Open ePharmacy / Set location</b>')
node(52,650,218,35,'Search / Browse Medicines')
node(326,650,218,35,'Upload Prescription + Patient Details')
node(52,600,218,40,'View Details / Add Medicines')
node(326,600,218,40,'Demo Pharmacist Review<br/>Review Suggested Items / Add to Cart')
node(188,535,220,32,'<b>Review Cart and Quantities</b>')
node(188,489,220,32,'<b>Prescription Items Present?</b>',True)
node(52,432,154,43,'<b>No</b><br/>Continue without prescription')
node(221,432,154,43,'<b>Yes: upload</b><br/>Attach prescription')
node(390,432,154,43,'<b>Yes: consult</b><br/>Request free doctor consult')
node(138,364,320,34,'Recipient, Address, Pincode, Slot, Payment, Updates')
node(158,315,280,34,'Log in if needed: Mobile + Demo OTP')
node(138,266,320,34,'<b>Validate Required Fields / Correct Missing Details</b>')
node(158,217,280,34,'Place Order / Local Order Confirmation')
node(188,168,220,34,'<b>My Orders / Track Order</b>')
node(52,108,238,40,'Order Details / Tracking / Invoice')
node(306,108,238,40,'Eligible Change / Cancel / Return / Reorder')
para('Review and consult are demo paths. Order confirmation does not demonstrate payment verification or pharmacist approval.',48,58,size=7.5,color=muted)
end()

start(4,'Two ways to start an order','Browse medicines directly or begin with a prescription.')
y=content('Journey A: browse and buy','1. Open ePharmacy and check the delivery pincode.<br/>2. Search by medicine name or salt, or choose a category.<br/>3. Refine the catalogue using prescription/OTC, price, and available facets or sorting.<br/>4. Review medicine details and add items to cart.<br/>5. Adjust quantities and review the bill and coupon.<br/>6. If any item needs a prescription, upload one or request a doctor consult.<br/>7. Complete address, slot, and payment details; log in when prompted.<br/>8. Place the local demo order and open tracking.',674)
y=content('Journey B: order using a prescription','1. Open the Upload Prescription page.<br/>2. Select a file and enter patient name and a valid 10-digit mobile number.<br/>3. Submit for the displayed pharmacist-review step.<br/>4. The prototype advances after about 2.5 seconds and shows predefined items.<br/>5. Review the items and choose Add to cart.<br/>6. Prescription filename carries into the cart; continue through normal checkout.',y)
y=content('Prescription and consultation branch','The checkout checks whether at least one cart item has a prescription flag. If so, an attached prescription filename or a requested doctor consult satisfies the current frontend gate. Requesting a consult displays an expected call within 30 minutes. A real clinician review, prescription decision, and dispensing approval are not demonstrated.',y)
content('Login behavior','Placing an order requires login. The mobile form collects a number; a six-digit OTP form follows, with a 30-second resend timer. The local verification handler checks only that six digits were entered. This needs a real authentication service.',y)
end()

start(5,'Checkout and validation','Correct missing details before the order can be placed.')
y=content('Address and delivery','Recipient name, house/flat number, street/area, and valid six-digit pincode are required. Delivery coverage uses an explicit Hyderabad pincode list. Express delivery uses a smaller list; a valid but unsupported express pincode requires another slot. Location detection may use browser geolocation and external reverse-geocoding services.',674)
y=content('Payment choice','The flow includes card, UPI-related choices, Razorpay selection, and Cash on Delivery. COD is blocked above INR 2,500. Card entry has frontend validation. Selecting Razorpay displays feedback; order placement does not wait for a verified gateway payment response. Payment failure/pending recovery must be designed and integrated.',y)
y=content('Prototype bill calculation','Medicine subtotal + delivery + optional Prime fee - Prime discount - coupon discount.<br/><b>Delivery:</b> INR 49, waived at subtotal INR 499 or with Prime.<br/><b>Prime:</b> INR 999 fee; 10% subtotal discount capped at INR 1,000.<br/><b>YODA10:</b> 10% subtotal discount capped at INR 150.<br/><b>Generic toggle:</b> uses generic prices in the estimate; actual substitution needs a separate verified approval process.',y)
y=content('Required checks and recovery','<b>Empty cart:</b> add medicines.<br/><b>Missing address or invalid pincode:</b> correct fields.<br/><b>Area not served:</b> use a supported address.<br/><b>Express unavailable:</b> select another slot.<br/><b>Prescription missing:</b> upload or request consult.<br/><b>Card details invalid:</b> correct them or choose another method.<br/><b>Logged out:</b> complete demo login and resume placement.',y)
content('Upload handling needs verification','The reviewed prescription handlers retain filenames and check file presence. Do not assume that MIME/type, size, malware screening, secure upload, or prescription authenticity checks are implemented end to end.',y)
end()

start(6,'After the order is placed','Confirmation, tracking, changes, cancellation, returns, and repeat orders.')
y=content('Confirmation and My Orders','Order creation stores selected medicines, total, delivery slot, payment label, prescription status, recipient/address, and update preference. Confirmation shows an order ID and offers Track Order or Continue Shopping. My Orders opens order detail, progress, delivery information, and invoice preview/download.',674)
y=content('Change delivery details','The change form can update recipient, address, pincode, slot, and update preference. Edits are allowed only before tracking step 3, provided the order is not delivered, cancelled, or return-requested. Address and express-service checks run again. Actual carrier updates require integration.',y)
y=content('Cancel an order','Choose cancellation, select a reason, and confirm, or keep the order. The UI describes cancellation before out-for-delivery. The cancellation handler updates local status and refund text; production must enforce eligibility on the server as well. COD shows no payment to refund. Prepaid copy states 3-5 working days; no refund transaction is demonstrated.',y)
y=content('Request a return','The return form requires a reason, such as wrong medicine, damage, or expiry. Submission sets Return Requested and displays pickup/refund text. Copy describes unopened original packaging within seven days of delivery and refund after quality check. The handler does not demonstrate reliable delivery-age eligibility or an actual pickup/refund service.',y)
content('Reorder and unavailable items','Reorder matches previous medicine names to the current catalogue, adds matching quantities to cart, and reports items that are no longer available. The customer must review the new cart, prices, prescription requirements, delivery details, and checkout again.',y)
end()

start(7,'Team review and integrations','Agree on the behavior before treating this as a live pharmacy service.')
y=content('Review scenarios','1. Complete catalogue and prescription-first journeys.<br/>2. Try medicine-name and salt searches, filters, and empty results.<br/>3. Test mixed prescription/OTC carts, quantity changes, and reorder misses.<br/>4. Test required address fields, invalid/unsupported pincodes, and express limits.<br/>5. Test consult-request and uploaded-prescription paths.<br/>6. Test login/resume, card validation, COD limit, coupon, Prime, and delivery totals.<br/>7. Verify confirmation, invoice, progress, and saved-address behavior.<br/>8. Test edits, cancellations, and returns at eligibility boundaries.<br/>9. Test mobile layout, keyboard use, back navigation, and storage failure.',674)
y=content('Integrations and decisions','<b>Identity:</b> real OTP delivery, verification, sessions, and account ownership.<br/><b>Catalogue:</b> live medicines, stock, prices, and order quantity limits.<br/><b>Clinical review:</b> secure prescription upload, pharmacist workflow, clinician consult, and approval before dispensing.<br/><b>Substitution:</b> verified equivalent products and explicit customer approval.<br/><b>Payments:</b> gateway results, COD policy, reconciliation, retries, and refunds.<br/><b>Fulfilment:</b> serviceability, slots, packing, courier events, and tracking.<br/><b>Policy:</b> enforce cancellation/return eligibility and confirm timelines.<br/><b>Communication:</b> operational WhatsApp/SMS/email notifications.',y)
y=content('Data and limitations','Cart, login flag, user phone, orders, coupon, saved addresses, and location are stored under mryoda-state-v1 in browser localStorage. This is not a server account/order record. The upload flow retains a filename rather than demonstrating secure document delivery to a pharmacist. Displayed tracking, invoice, refund, and consult messages do not prove connected services.',y)
content('Source references','Public entry: src/app/epharmacy/page.tsx. Account order/tracking routes embed the same flow. Primary source: public/care-flows/epaharmacy.html, including renderCatalog, cartOrderMissing, placeOrder, submitOrder, verifyOtpLogin, submitRxOrder, advanceRxReview, billSnapshot, orderEditable, cancellation/return, reorder, and state handlers. Wrapper: src/components/marketing/CareFlow.tsx.',y)
end()
c.save()
reader=PdfReader(OUT)
assert len(reader.pages)==7
assert all(len(page.extract_text())>300 for page in reader.pages)

# Keep a text companion for easy future editing and source review.
import re
md=['# ePharmacy: Functional Flow and User Journeys','Prepared: 14 December 2026. Based on current repository source review.','']
for title,text in reference:
    text=text.replace('<br/>','\n\n').replace('<b>','**').replace('</b>','**')
    md.extend(['## '+title,'',re.sub('<[^>]+>','',text),''])
md.extend(['## Diagram','', 'The branching diagram is included on page 3 of the companion PDF. Page 2 retains the step-by-step content flow.',''])
(ROOT/'docs/epharmacy-user-flow.md').write_text('\n'.join(md),encoding='utf-8')
print(f'Created {OUT} ({len(reader.pages)} pages)')
