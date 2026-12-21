// Reuse appointment handlers with Mr. Yoda's order-details panels.
window.addEventListener('load',()=>setTimeout(()=>{
 const params=new URLSearchParams(location.search),id=params.get('id');
 const card=[...document.querySelectorAll('#list article[data-appointment-id]')].find(item=>item.dataset.appointmentId===id);
 const prescriptionView=params.get('prescription')==='1';
 const back=prescriptionView?'/account/prescriptions/':'my-appointments.html'+(params.get('site-account')==='1'?'?site-account=1':'');
 const layout=document.createElement('div');layout.className='wrap section appointment-details-page mh';
 layout.innerHTML='<div class="medicine-track-heading appointment-details-heading"><a class="medicine-track-back" href="'+back+'" '+(prescriptionView?'target="_top"':'')+' aria-label="Back to '+(prescriptionView?'prescriptions':'appointments')+'" title="Back to '+(prescriptionView?'prescriptions':'appointments')+'"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" stroke-linecap="round" stroke-linejoin="round"/></svg></a><div class="appointment-details-heading-copy"><h1 class="pg-title">Appointment details</h1><p>View your consultation status, booking details, and appointment actions.</p></div></div>';
 if(!card){layout.insertAdjacentHTML('beforeend','<section class="card appointment-not-found"><h2>Appointment not found</h2><p>Return to your appointments to select a booking.</p></section>');root.replaceChildren(layout);return}
 const booking=[...records,...appointmentHistory()].find(item=>item.id===id),provider=doctors.find(item=>item.id===Number(booking.doctorId));
 const el=(className,html='')=>{const node=document.createElement('section');node.className=className;node.innerHTML=html;return node};
 const content=el('appointment-order-details');content.id='ordersContent';content.append(layout.querySelector('.appointment-details-heading'));layout.append(content);
 const summary=el('appointment-details-summary');summary.style.setProperty('--appointment-status-color',card.style.getPropertyValue('--appointment-status-color'));
 summary.append(card.querySelector('.appointment-order-header'),card.querySelector('.appointment-card-details'));content.append(summary);
 const grid=el('medicine-details-grid'),left=el('medicine-details-left'),right=el('medicine-details-right');grid.append(left,right);content.append(grid);
 const list=document.getElementById('list');list.replaceChildren(card);const results=el('appointments-results');results.append(list);left.append(results);
 card.querySelector('.appointment-view')?.remove();card.querySelector('.appointment-order-amount')?.remove();
 // Details expose actions directly; the listing keeps its compact More menu.
 card.dataset.detailsActions='true';
 const actions=card.querySelector('.appointment-card-actions');
 const reportsButton=card.querySelector('[data-demo-reports]');
 reportsButton?.remove();
 if(actions){
  const menu=actions.querySelector('.appointment-more');
  if(menu){[...menu.querySelectorAll('.appointment-more-menu>button,.appointment-more-menu>a')].forEach(button=>actions.append(button));menu.remove()}
  if(booking.mode==='Clinic')actions.querySelector('[data-act="join"]')?.remove();
  actions.classList.remove('appointment-card-actions');actions.classList.add('appointment-detail-actions');
  ['receipt','reschedule','cancel'].forEach(action=>{const button=actions.querySelector('[data-act="'+action+'"]');if(button){button.textContent={receipt:'Download receipt',reschedule:'Reschedule',cancel:'Cancel appointment'}[action];button.classList.remove('appointment-primary');actions.append(button)}});
 }
 const info=el('appointment-extra-details medicine-booking-timeline','<h2 class="medicine-details-panel-title">'+(booking.mode==='Clinic'?'Clinic location':'Consultation information')+'</h2>'+(booking.mode==='Clinic'?'<strong>'+esc(provider.hospital)+'</strong><p>'+esc(provider.address||[provider.location,provider.city].join(', '))+'</p>':'<p>'+(booking.mode==='Priority'?'Expect a doctor call within four hours of your request.':'Your '+esc((booking.callType||'video').toLowerCase())+' consultation is scheduled for '+dateLabel(booking.date)+' at '+esc(booking.time)+' IST.')+'</p>'));
 if(booking.mode==='Clinic'){const directions=card.querySelector('.appointment-directions');if(directions)info.append(directions)}left.append(info);
 const reports=booking.selectedReports||[];
 const reportsPanel=el('appointment-reports-panel medicine-booking-timeline','<h2 class="medicine-details-panel-title">Reports</h2><p class="appointment-reports-description">'+(reports.length?reports.length+' report'+(reports.length===1?'':'s')+' shared for this consultation.':'No reports were shared for this consultation.')+'</p>');
 if(reports.length){const button=reportsButton||document.createElement('button');button.type='button';button.className='outline appointment-view-reports';button.textContent='View reports';button.onclick=()=>showDemoReports(booking);reportsPanel.append(button)}
 if(booking.mode!=='Clinic')left.append(reportsPanel);
 const cancelled=booking.status==='cancelled',pending=booking.status==='pending',completed=booking.status==='completed';
 const steps=cancelled?['Appointment booked','Appointment cancelled']:['Appointment booked',pending?'Awaiting confirmation':'Appointment confirmed','Consultation completed'];
 const current=completed?2:1;
 const timeline=el('medicine-booking-timeline','<h2 class="medicine-details-panel-title">Booking Timeline</h2><ol class="medicine-timeline-rows">'+steps.map((label,index)=>'<li class="medicine-timeline-step" data-reached="'+(index<=current)+'" '+(cancelled&&index===1?'data-cancelled="true"':'')+'><span class="medicine-timeline-date">'+(index===0&&booking.createdAt?esc(new Date(booking.createdAt).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'})):index===2&&completed?dateLabel(booking.date):index>current?'Pending':'')+'</span><span class="medicine-timeline-marker"><span class="medicine-timeline-dot"></span>'+(index<steps.length-1?'<span class="medicine-timeline-line"></span>':'')+'</span><div class="medicine-timeline-description"><strong class="medicine-timeline-title">'+label+'</strong>'+(index===current&&booking.status==='upcoming'?'<span class="medicine-timeline-current">Upcoming</span>':'')+'</div></li>').join('')+'</ol>');left.append(timeline);
 const paid=['paid','demo_success'].includes(booking.payment);
 const samplePayment=['MY-DOC-20508','MY-DOC-20482','MY-DOC-20496','MY-DOC-20430','MY-DOC-20431','MY-DOC-20398'].includes(booking.id);
 const sampleDate=new Date(booking.createdAt||new Date(new Date(booking.date+'T09:15:00+05:30').getTime()-2*86400000).toISOString());
 const paymentMethod=booking.paymentMethod||booking.pay||(samplePayment?'UPI (PhonePe)':'Not available');
 const transactionId=booking.transactionId||(samplePayment?'DEMO_TXN_'+booking.id.replace(/\D/g,''):'Not available');
 const paidAt=booking.paidAt?new Date(booking.paidAt):samplePayment&&paid?sampleDate:null;
 const paymentDate=paidAt&&!Number.isNaN(paidAt.valueOf())?paidAt.toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST':pending?'Awaiting confirmation':'Not available';
 const payRow=(label,value)=>'<div class="row between medicine-pay-row"><dt class="medicine-pay-label">'+label+'</dt><dd class="medicine-pay-value">'+esc(value)+'</dd></div>';
 right.append(el('cart-panel','<div class="row between medicine-payment-heading"><h2 class="os-title">Payment Summary</h2><span class="medicine-payment-badge '+(paid?'':'is-unpaid')+'">'+(paid?'Paid':pending?'Pending':'Unavailable')+'</span></div><dl class="medicine-payment-breakdown">'+payRow('Consultation fee',money(booking.total))+'</dl><div class="medicine-payment-total"><span>'+(pending?'Amount Payable':'Total Amount')+'</span><strong>'+money(booking.total)+'</strong></div><section class="medicine-payment-details"><h3 class="medicine-payment-details-title">Payment Details</h3><dl class="medicine-payment-metadata">'+payRow('Payment Method',paymentMethod)+payRow('Transaction ID',transactionId)+payRow('Payment Date & Time',paymentDate)+payRow('Payment Type',booking.paymentType||(samplePayment?'Online payment':'Not available'))+'</dl>'+(samplePayment?'<p class="appointment-payment-demo-note">Sample payment details for this demo appointment.</p>':'')+'</section>'));
 const assistance=document.createElement('a');assistance.className='medicine-assistance';assistance.href='tel:+919135353535';assistance.innerHTML='<span class="medicine-assistance-phone" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M22 17v3a2 2 0 0 1-2 2A20 20 0 0 1 2 4a2 2 0 0 1 2-2h3l2 5-3 2a16 16 0 0 0 9 9l2-3 5 2Z"/></svg></span><span class="medicine-assistance-copy"><strong class="medicine-assistance-title">Need assistance?</strong><span class="medicine-assistance-description">Speak instantly with our medical support crew</span></span>';right.append(assistance);
 const cancelAction=actions?.querySelector('[data-act="cancel"]');
 if(cancelAction){const cancelRow=el('appointment-cancel-section');cancelRow.append(cancelAction);content.append(cancelRow)}
 const recent=[...new Map([...records,...appointmentHistory()].map(item=>[item.id,item])).values()].sort((a,b)=>new Date(b.createdAt||b.date)-new Date(a.createdAt||a.date));
 if(recent.length>1){
  const recentSection=el('appointment-recent-section','<h2>Your recent appointments</h2>');
  const recentList=document.createElement('ul');recentList.className='appointment-recent-list';
  recent.forEach(item=>{
   const doctor=doctors.find(doctor=>doctor.id===Number(item.doctorId)),row=document.createElement('li'),link=document.createElement('a');
   link.className='appointment-recent-link';link.href='appointment-details.html?id='+encodeURIComponent(item.id)+(params.get('site-account')==='1'?'&site-account=1':'');
   if(item.id===id)link.setAttribute('aria-current','page');
   link.innerHTML='<span class="appointment-recent-copy"><strong>'+esc(item.id)+'</strong><span>'+esc(doctor?.name||'Doctor consultation')+' · '+dateLabel(item.date)+'</span></span><span class="appointment-recent-amount">'+money(item.total)+'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
   row.append(link);recentList.append(row);
  });recentSection.append(recentList);content.append(recentSection);
 }
 root.replaceChildren(layout);
 if(params.get('prescription')==='1' && canViewPrescription(booking)) setTimeout(()=>showDemoPrescription(id),0);
},0));
