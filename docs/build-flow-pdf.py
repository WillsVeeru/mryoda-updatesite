from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/pdf/find-doctors-user-flow.pdf'
OUT.parent.mkdir(parents=True, exist_ok=True)
c = canvas.Canvas(str(OUT), pagesize=(595.28, 841.89))
c.setTitle('Mr. Yoda - Find Doctors and User Flow')
c.setAuthor('Mr. Yoda')
W, H = 595.28, 841.89
ink, green, muted, pale = [HexColor(v) for v in ('#16352D','#16745A','#52645E','#EDF5F1')]
style = ParagraphStyle('body', fontName='Helvetica', fontSize=10.5, leading=15, textColor=ink)

def para(text, x, y, width=499, size=10.5, bold=False, color=None):
    st = ParagraphStyle('local', parent=style, fontSize=size, leading=size*1.42,
                        fontName='Helvetica-Bold' if bold else 'Helvetica', textColor=color or ink)
    p = Paragraph(text, st)
    _, h = p.wrap(width, 700)
    p.drawOn(c, x, y-h)
    return y-h

def start(n, title, subtitle):
    c.setFillColor(green); c.rect(0,H-12,W,12,fill=1,stroke=0)
    para('MR. YODA / TEAM FLOW GUIDE',48,H-37,size=9,bold=True,color=green)
    para(title,48,H-75,size=25,bold=True)
    para(subtitle,48,H-120,size=11,color=muted)
    c.setStrokeColor(HexColor('#D7E3DD')); c.line(48,46,W-48,46)
    para('14 December 2026  |  Based on the current website code',48,34,size=8,color=muted)
    para(f'{n} / 7',510,34,width=50,size=8,color=muted)

def end(): c.showPage()
def section(title,text,y):
    y=para(title,48,y,size=13,bold=True)-7
    return para(text,48,y)-21

def box(x,y,w,h,title,body):
    c.setFillColor(pale); c.roundRect(x,y-h,w,h,8,fill=1,stroke=0)
    para(title,x+12,y-10,w-24,size=11,bold=True)
    para(body,x+12,y-33,w-24,size=9.5)

def arrow(x,y1,y2):
    c.setStrokeColor(green);c.setFillColor(green); c.setLineWidth(1.5)
    c.line(x,y1,x,y2+5)
    p=c.beginPath();p.moveTo(x-4,y2+7);p.lineTo(x,y2);p.lineTo(x+4,y2+7);p.close()
    c.drawPath(p,fill=1,stroke=0)

start(1,'Find Doctors and User Flow','A shared guide for product, design, engineering, and QA')
y=section('What the user wants to achieve','Find an appropriate doctor, book a consultation for self or family, and manage the appointment afterward.',H-175)
y=section('Who uses this flow','<b>Patient:</b> books care for themselves.<br/><b>Family member or caregiver:</b> arranges care for a relative.<br/><b>Returning patient:</b> reviews, changes, or repeats a booking.',y)
y=section('The journey in one sentence','Discover a doctor → choose the consultation → select the patient → review and pay → receive confirmation → manage the appointment.'.replace(' → ',' &gt; '),y)
box(48,y,499,94,'How to read this guide','Page 2: step-by-step content flow. Page 3: user flow diagram. Page 4: consultation branches. Page 5: booking journeys. Page 6: payment and appointment management. Page 7: validation and launch decisions.')
y-=119
y=section('Current implementation status','This is a frontend prototype. Doctor profiles and availability use sample data; payment outcomes are simulated. Live booking, actual calls, verified payments, refunds, and clinician-issued documents require integration.',y)
para('Scope: patient and family booking. Provider, administrator, pharmacy, and diagnostics workflows are outside this guide. Source reviewed without browser execution.',48,y,size=9,color=muted)
end()

start(2,'The complete flow','Read from top to bottom. Each box represents a user step.')
steps=[('1. Discover','Search with city, choose a specialty, select a health concern, or browse All Specialties.'),
('2. Choose a doctor','Review listing and availability. Open the profile for qualifications, languages, clinic, fee, and directions.'),
('3. Choose consultation','In-clinic or standard remote: select date and time. Priority remote: review the four-hour call window.'),
('4. Choose the patient','Select self or family, or add a family member. Optionally attach reports. Acknowledge authority.'),
('5. Review checkout','Check doctor, patient, schedule, fee, coupon and payment method. Acknowledge terms.'),
('6. Resolve payment','Success: show confirmation. Failure: allow retry. Pending: await verification and avoid duplicate payment.'),
('7. Manage the appointment','Open My Appointments for consultation access, clinic details, changes, documents, or Book again.')]
y=677
for i,(t,b) in enumerate(steps):
    box(48,y,499,61,t,b)
    if i<6: arrow(W/2,y-62,y-76)
    y-=78
para('Shortcut: a user may book directly from the doctor listing, without opening the profile.',48,111,size=9,color=muted)
end()

start(3,'User flow diagram','Consultation branches, payment outcomes, and actions after booking.')

def node(x,y,w,h,text,decision=False):
    c.setFillColor(HexColor('#DCECE3') if decision else pale)
    c.setStrokeColor(green if decision else HexColor('#C8DCD1'))
    c.roundRect(x,y-h,w,h,6,fill=1,stroke=1)
    st=ParagraphStyle('node',parent=style,fontSize=8.5,leading=11,alignment=1)
    p=Paragraph(text,st);_,height=p.wrap(w-12,h)
    p.drawOn(c,x+6,y-h/2-height/2)

def edge(points):
    c.setStrokeColor(green);c.setFillColor(green);c.setLineWidth(1)
    p=c.beginPath();p.moveTo(*points[0])
    for point in points[1:]:p.lineTo(*point)
    c.drawPath(p,stroke=1)
    x,y=points[-1];px,py=points[-2]
    import math
    angle=math.atan2(y-py,x-px)
    p=c.beginPath();p.moveTo(x,y)
    p.lineTo(x-5*math.cos(angle-.5),y-5*math.sin(angle-.5))
    p.lineTo(x-5*math.cos(angle+.5),y-5*math.sin(angle+.5));p.close()
    c.drawPath(p,fill=1,stroke=0)

# Draw connectors first, so they terminate cleanly at node boundaries.
for top,bottom in [(680,665),(635,620),(590,575),(545,530),(500,482),
                   (435,418),(388,374),(344,330),(300,286),(256,240)]:
    edge([(298,top),(298,bottom)])
# Optional profile and direct booking paths.
edge([(208,605),(115,605),(115,575)])
edge([(172,560),(208,560)])
para('View profile',56,591,width=102,size=7.5,color=muted)
para('Book directly',395,589,width=105,size=7.5,color=muted)
# Consultation forks and merge.
edge([(298,500),(298,491),(129,491),(129,482)])
edge([(298,500),(298,491),(467,491),(467,482)])
edge([(129,435),(129,427),(298,427),(298,418)])
edge([(467,435),(467,427),(298,427),(298,418)])
# Payment outcomes and retry loop.
edge([(298,256),(298,249),(129,249),(129,240)])
edge([(298,256),(298,249),(467,249),(467,240)])
edge([(129,202),(129,193),(298,193),(298,184)])
edge([(467,202),(467,193),(298,193),(298,184)])
edge([(378,221),(388,221),(388,315),(378,315)])
para('Retry',391,300,width=45,size=7.5,color=muted)
# Final actions.
edge([(298,154),(298,145),(171,145),(171,137)])
edge([(298,154),(298,145),(425,145),(425,137)])
node(208,700,180,20,'<b>Find Doctors</b>')
node(163,665,270,30,'Search or choose specialty / concern')
node(208,620,180,30,'<b>Doctor Listing</b>')
node(58,575,114,30,'View Doctor Profile')
node(208,575,180,30,'<b>Book Consultation</b>')
node(208,530,180,30,'<b>Consultation Type?</b>',True)
node(52,482,154,47,'<b>In-clinic</b><br/>Select date and time')
node(221,482,154,47,'<b>Standard</b><br/>Audio/video + date and time')
node(390,482,154,47,'<b>Priority</b><br/>Audio/video + 4-hour call window')
node(178,418,240,30,'Select Self or Family Member')
node(148,374,300,30,'Optional Reports + Patient Acknowledgement')
node(218,330,160,30,'<b>Checkout and Payment</b>')
node(218,286,160,30,'<b>Payment Result?</b>',True)
node(52,240,154,38,'<b>Success</b><br/>Booking Confirmation')
node(218,240,160,38,'<b>Failed</b><br/>Return to checkout')
node(390,240,154,38,'<b>Pending</b><br/>Check Payment Status')
node(208,184,180,30,'<b>My Appointments</b>')
node(52,137,238,38,'Consultation Access / Clinic Details')
node(306,137,238,38,'Reschedule / Cancel / Book Again')
para('Prototype: payments and consultation delivery are simulated. See pages 4-7 for rules and limitations.',48,80,size=8,color=muted)
end()

start(4,'Three consultation paths','The selected doctor determines which types are available.')
y=674
for title,body in [
('A. In-clinic consultation','<b>User choice:</b> available date and time.<br/><b>Attendance:</b> visit the clinic; audio/video does not apply.<br/><b>Prototype fee:</b> INR 500.<br/><b>After booking:</b> review clinic details and directions.'),
('B. Standard audio or video','<b>User choice:</b> audio or video, plus an available date and time.<br/><b>Attendance:</b> scheduled remote consultation.<br/><b>Prototype fee:</b> INR 800.<br/><b>After booking:</b> review consultation access in My Appointments.'),
('C. Priority audio or video','<b>User choice:</b> audio or video; no scheduled slot selection.<br/><b>Expectation shown:</b> call within four hours, requested for today.<br/><b>Prototype fee:</b> INR 1,200.<br/><b>After booking:</b> remain available; changes show support guidance.')]:
    box(48,y,499,136,title,body);y-=153
section('Rules shared by all three paths','Unavailable types cannot be selected. All paths continue through patient selection, checkout, confirmation, and My Appointments. The four-hour expectation and fees are prototype settings that need operational confirmation.',y)
end()

start(5,'Booking for self or family','Both journeys share the same discovery and checkout screens.')
y=section('Journey 1: book for yourself','1. Choose a specialty or concern and review doctors.<br/>2. Open a profile or choose Book consultation from the listing.<br/>3. Select the consultation type and valid schedule, if required.<br/>4. Select yourself as the patient.<br/>5. Optionally select existing reports or upload relevant files.<br/>6. Acknowledge patient details and authority.<br/>7. Review checkout, select a payment method, and accept terms.<br/>8. Complete simulated payment and review confirmation.',674)
y=section('Journey 2: book for a family member','1. Find a doctor and choose the consultation type and schedule.<br/>2. Select the relative, or choose Add family member.<br/>3. Enter the family member\'s name, relationship, and age.<br/>4. Check that the patient and selected reports belong together.<br/>5. Acknowledge authority to arrange the consultation.<br/>6. Complete checkout and review the confirmation details.<br/>7. Open My Appointments for the relative\'s booking.',y)
y=section('Before the user continues','A standard or clinic appointment requires a valid slot. Patient acknowledgement is required before payment. Choosing a different patient resets the acknowledgement; the user must review the new selection.',y)
box(48,y,499,80,'Optional reports','Accepted uploads: PDF, JPG, JPEG, and PNG, up to 10 MB per file. Invalid files are skipped. Separate production report-sharing consent and secure storage still need confirmation.')
end()

start(6,'Payment and appointment management','Success, failure, and pending payment must lead to clear next steps.')
y=674
for title,body in [('Payment succeeds','Show booking ID, doctor, patient, consultation details, amount, and preparation guidance. Offer copy ID, calendar export, receipt, and My Appointments.'),('Payment fails','Remain at checkout, show a failure message, and allow the user to retry.'),('Payment is pending','Create a pending appointment and block repeat payment in the current checkout. In My Appointments, Check status offers simulated confirmation.')]:
    y=section(title,body,y)
y=section('What users do in My Appointments','<b>Upcoming remote:</b> view consultation access.<br/><b>Upcoming clinic:</b> view clinic details and directions.<br/><b>Upcoming standard/clinic:</b> request reschedule or cancellation, when allowed.<br/><b>Priority:</b> review support guidance for changes.<br/><b>Completed remote:</b> view summary/prescription and available PDF.<br/><b>Return visit:</b> use Book again to restart from the doctor profile.',y)
y=section('Prototype rules for changes','Changes are blocked less than 30 minutes before the appointment. A reason is required, up to 255 characters. A rescheduled slot must be available, use a 10-minute interval, and be at least five hours ahead.',y)
para('These are demo rules. Refund processing, final policy, actual payment verification, and live consultation access are not established by this prototype.',48,y,size=9,color=muted)
end()

start(7,'Team review and launch decisions','Use these points to agree on expected behavior and remaining work.')
y=section('Key checks for the team','1. Verify all three consultation paths for self and family.<br/>2. Test unavailable doctors, no slots, date changes, and missing consent.<br/>3. Test valid/invalid uploads and coupon apply/remove totals.<br/>4. Exercise successful, failed, and pending payments.<br/>5. Check confirmation details, calendar, receipt, and Book again.<br/>6. Test change-policy boundaries and priority support guidance.<br/>7. Review mobile controls, keyboard use, and direct entry with missing state.',674)
y=section('Decisions and integrations still needed','<b>Identity:</b> decide where login or OTP is required and how family authority works.<br/><b>Search:</b> home search currently matches specialties; unmatched text falls back to Cardiology. Doctor-name search needs implementation/verification.<br/><b>Providers:</b> connect real profiles, city coverage, and live availability.<br/><b>Payment:</b> connect gateway, status verification, refunds, and duplicate protection.<br/><b>Membership:</b> displayed options need purchase, total, and benefits integration.<br/><b>Clinical context:</b> persist consultation notes and implement secure report sharing.<br/><b>Care delivery:</b> connect actual audio/video, priority dispatch, and clinician documents.<br/><b>Communication:</b> implement confirmations, reminders, changes, and support handoff.',y)
y=section('Source and scope of verification','Prepared from the repository document docs/find-doctors-user-flow.md and the care-flow implementation: app.js, demo-consultations.js, site-integration.js, and the application CareFlow wrapper. This guide summarizes reviewed source behavior; the review scenarios above have not been executed.',y)
para('The detailed Markdown document remains the companion reference for screen filenames, state handling, recovery cases, and implementation limitations.',48,y,size=9,color=muted)
end()
c.save()
reader=PdfReader(OUT)
assert len(reader.pages)==7
for index,page in enumerate(reader.pages,1):
    assert len(page.extract_text())>300, f'Empty page {index}'
print(f'Created {OUT} ({len(reader.pages)} pages)')
