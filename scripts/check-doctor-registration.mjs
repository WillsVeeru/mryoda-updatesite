import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';

const base = process.env.CARE_TEST_URL || 'http://localhost:3000';
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage();
    await page.setViewport({ width, height: 900 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/care-flows/doctor-listing.html?specialty=General%20Physician`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => sessionStorage.setItem('mryoda:care-screened', '1'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.doctor-list-card [data-doctor-registration]');
    const cards = await page.$$eval('.doctor-list-card', nodes => nodes.map(node => ({ name: node.querySelector('h3')?.textContent, registration: node.querySelector('[data-doctor-registration]')?.textContent })));
    assert.ok(cards.length > 0);
    assert.ok(cards.every(card => /^Registration no\. DEMO-TG-\d+ · Telangana State Medical Council$/.test(card.registration)), JSON.stringify(cards));
    assert.equal(new Set(cards.map(card => card.registration)).size, cards.length, 'Every listed doctor needs a distinct demo number');
    const consultationDots = await page.$$eval('.doctor-list-card .doctor-consultation-types > li + li', nodes => nodes.map(node => getComputedStyle(node, '::before').content));
    assert.ok(consultationDots.length > 0 && consultationDots.every(dot => dot.includes('·')), 'Doctor card consultation types need dot separators');
    const data = await page.evaluate(() => doctors.map(({ id, registrationNumber, registrationCouncil, registrationIsDemo }) => ({ id, registrationNumber, registrationCouncil, registrationIsDemo })));
    assert.equal(data.length, 9);
    assert.equal(new Set(data.map(doctor => doctor.registrationNumber)).size, data.length);
    assert.ok(data.every(doctor => doctor.registrationNumber.startsWith('DEMO-') && doctor.registrationCouncil && doctor.registrationIsDemo));

    await page.goto(`${base}/care-flows/doctor-profile.html?id=1`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.profile-page-heading [data-doctor-registration]');
    assert.match(await page.$eval('.profile-page-heading [data-doctor-registration]', node => node.textContent), /Registration no\. DEMO-TG-1001 · Telangana State Medical Council/);
    assert.equal(await page.$eval('.live-profile-intro [data-profile-consultation-types]', node => node.innerText), 'In-clinic · Standard video & audio · Priority video & audio');
    assert.equal(await page.$eval('.live-profile-intro .profile-consultation-strip', node => getComputedStyle(node).borderTopStyle), 'solid');
    assert.equal(await page.$eval('.live-profile-intro .profile-consultation-strip', node => node.getBoundingClientRect().top - node.previousElementSibling.getBoundingClientRect().bottom >= 16), true, 'Divider needs breathing room below the profile summary');
    assert.equal(await page.$('.profile-page-heading [data-profile-consultation-types]'), null);
    await page.goto(`${base}/care-flows/doctor-profile.html?id=3`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.live-profile-intro [data-profile-consultation-types]');
    assert.equal(await page.$eval('.live-profile-intro [data-profile-consultation-types]', node => node.innerText), 'In-clinic · Priority video & audio');
    assert.equal(await page.$eval('.live-booking-card', node => node.textContent.includes('Availability and final fee are confirmed during booking.')), false);
    assert.equal(await page.$eval('#profilePriorityCallInfo', node => node.hidden), true);
    await page.hover('.profile-priority-help');
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.profile-priority-tooltip')).visibility === 'visible');
    assert.match(await page.$eval('.profile-priority-tooltip', node => node.textContent), /within 4 hours/);
    for (const callType of ['Video', 'Audio']) {
      await page.click(`.profile-consultation-prices [data-price-mode="Priority"][data-call-type="${callType}"] input`);
      assert.equal(await page.$eval('#profilePriorityCallInfo', node => node.hidden), false);
      assert.equal(await page.$eval('#profilePriorityCallInfo', node => node.previousElementSibling.id), 'liveBook');
    }
    await page.click('.profile-consultation-prices [data-price-mode="Clinic"] input');
    assert.equal(await page.$eval('#profilePriorityCallInfo', node => node.hidden), true);
    await page.goto(`${base}/care-flows/doctor-profile.html?id=6`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.live-profile-intro [data-profile-consultation-types]');
    assert.equal(await page.$eval('.live-profile-intro [data-profile-consultation-types]', node => node.innerText), 'In-clinic');

    await page.goto(`${base}/care-flows/my-appointments.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => typeof showDemoPrescription === 'function');
    const pdf = await page.evaluate(async () => {
      const booking = { id: 'TEST-RX-1', doctorId: 1, patientId: 'self', date: '2026-12-19', time: '10:00 AM', mode: 'Online', status: 'completed', newMedicines: [] };
      records.push(booking);
      showDemoPrescription(booking.id);
      const doctor = doctors[0];
      const record = { booking, doctor, patient: patientList[0], summary: 'Demo summary.', currentMedicines: [], newMedicines: [], followUpLabel: '2 Jan 2027', dateLabel: '19 Dec 2026', modeLabel: 'Online consultation' };
      const blob = await createPrescriptionPdf(record);
      const content = new TextDecoder().decode(await blob.arrayBuffer());
      let missingRejected = false;
      try { await createPrescriptionPdf({ ...record, doctor: { ...doctor, registrationNumber: null } }); }
      catch { missingRejected = true; }
      return { content, missingRejected };
    });
    assert.match(await page.$eval('.prescription-preview [data-doctor-registration]', node => node.textContent), /Registration no\. DEMO-TG-1001/);
    assert.match(await page.$eval('.prescription-verification-note', node => node.textContent), /not a valid prescription/);
    assert.equal(await page.$eval('#buyPrescriptionMedicines', button => button.disabled), true);
    assert.equal(await page.$eval('#downloadDoctorPrescription', button => button.disabled), false);
    assert.ok(pdf.content.includes('DEMO-TG-1001'));
    assert.ok(pdf.content.includes('Registration no.'));
    assert.ok(pdf.content.includes('Telangana State Medical Council'));
    assert.ok(pdf.content.includes('DEMO ONLY'));
    assert.equal(pdf.missingRejected, true);
    assert.deepEqual(errors, []);
    console.log(`PASS ${width}px: distinct demo registration numbers on listing and profile, sample prescription preview and PDF, missing-number guard`);
    await page.close();
  }
} finally { await browser.close(); }
