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
    await page.goto(base + '/care-flows/find-doctors.html', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => {
      sessionStorage.clear();
    });
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
      page.evaluate(() => document.querySelector('[data-spec="Cardiology"]').click()),
    ]);
    assert.equal(new URL(page.url()).searchParams.get('specialty'), 'Cardiology');
    assert.equal(await page.$eval('main', el => el.hidden && el.inert), true, 'Cardiology card cannot expose booking before screening');
    assert.equal(await page.$eval('.care-emergency-screen', el => el.open && el.getAttribute('aria-modal') === 'true'), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.$eval('.care-emergency-screen', el => el.open), true, 'Escape must not skip the safety check');
    await page.evaluate(() => {
      const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now() + 86400000));
      sessionStorage.setItem('yodaDraft', JSON.stringify({ doctorId: 1, specialty: 'General Physician', city: 'Hyderabad', date, time: '10:00 AM', mode: 'Clinic', patientId: 'self' }));
    });
    const bookingPages = ['doctor-listing.html', 'doctor-profile.html?id=1', 'appointment-booking.html', 'patient-selection.html', 'checkout-payment.html'];
    for (const route of bookingPages) {
      await page.goto(`${base}/care-flows/${route}`, { waitUntil: 'domcontentloaded' });
      if (route === bookingPages[0]) {
        assert.equal(await page.$eval('main', el => el.hidden && el.inert), true, 'Doctor list must await screening');
        await page.click('[data-care-screen="no"]');
      }
      assert.equal(await page.$eval('main', el => el.hidden || el.inert), false, route);
      assert.equal(await page.$eval('[data-care-emergency-notice]', el => !!(el.compareDocumentPosition(document.querySelector('main')) & Node.DOCUMENT_POSITION_FOLLOWING)), true);
      assert.equal(await page.$eval('[data-care-emergency-notice]', el => el.hidden), true, 'Routine 108 banner stays hidden after No');
    }
    assert.equal(await page.evaluate(() => sessionStorage.getItem('mryoda:care-screened')), '1');
    await page.goto(`${base}/find-doctors/flow/?step=${encodeURIComponent('doctor-listing.html?specialty=Dermatology')}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('iframe')?.contentDocument?.querySelector('.crumbs a[data-care-home]'));
    assert.equal(await page.$eval('iframe', frame => frame.contentDocument.querySelector('.crumbs a[data-care-home]').getAttribute('href')), '/find-doctors/');
    await page.$eval('iframe', frame => frame.contentDocument.querySelector('.crumbs a[data-care-home]').click());
    await page.waitForFunction(() => location.pathname === '/find-doctors/' && !!document.querySelector('input[aria-label="Search symptoms, conditions, doctors, tests or medicines"]'));
    await page.goto(`${base}/care-flows/doctor-profile.html?id=1`, { waitUntil: 'domcontentloaded' });
    assert.equal(await page.$eval('.crumbs a[data-care-home]', link => link.getAttribute('href')), '/find-doctors/', 'Profile breadcrumb must use the current landing page');
    await page.goto(`${base}/find-doctors/flow/?step=${encodeURIComponent('doctor-listing.html?specialty=Cardiology')}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('iframe')?.contentDocument?.querySelector('#results'));
    assert.equal(await page.$$eval('[data-care-emergency-notice]', nodes => nodes.filter(el => el.getClientRects().length > 0).length), 0, 'Main-site listing has no routine banner after No');
    // Consultation notes must stop progression before patient selection/payment.
    await page.goto(base + '/care-flows/appointment-booking.html', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('main textarea');
    assert.equal(await page.$eval('#next', button => button.disabled), true, 'Symptoms or a concern are required before continuing');
    await page.type('main textarea', 'Routine follow-up');
    assert.equal(await page.$eval('main', el => el.hidden || el.inert), false, 'Ordinary notes must not trigger the emergency block');
    await page.$eval('[name="bookingSlot"]:not(:disabled)', input => input.click());
    assert.equal(await page.$eval('#next', button => button.disabled), false, 'A valid slot permits continuing with ordinary notes');
    await page.$eval('#next', button => button.click());
    await page.waitForFunction(() => location.pathname.endsWith('/patient-selection.html'));
    await page.goto(base + '/care-flows/appointment-booking.html', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('main textarea');
    await page.type('main textarea', 'Headache');
    await page.$eval('[name="bookingSlot"]:not(:disabled)', input => input.click());
    assert.equal(await page.$eval('#next', button => button.disabled), false);
    await page.$eval('main textarea', field => { field.value = ''; field.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.type('main textarea', 'I have chest pain');
    await page.waitForSelector('#careNotesEmergency:not([hidden]) a[href="tel:108"]');
    assert.equal(await page.$eval('main', el => el.hidden || el.inert), false, 'Appointment section stays visible with the inline warning');
    assert.equal(await page.$eval('#next', button => button.disabled), true);
    await page.$eval('[name="bookingSlot"]:not(:disabled)', input => input.click());
    assert.equal(await page.$eval('#next', button => button.disabled), true, 'Changing a slot cannot re-enable Continue for red-flag notes');
    await page.$eval('#next', el => el.click());
    assert.equal(new URL(page.url()).pathname, '/care-flows/appointment-booking.html');
    assert.equal(await page.evaluate(() => sessionStorage.getItem('mryoda:care-notes-emergency')), '1');
    assert.equal(await page.evaluate(() => sessionStorage.getItem('mryoda:care-emergency')), null);
    await page.goto(base + '/care-flows/patient-selection.html', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => location.pathname.endsWith('/appointment-booking.html'));
    await page.waitForSelector('#careNotesEmergency:not([hidden])');
    await page.type('main textarea', 'Follow-up for headache');
    assert.equal(await page.$eval('#careNotesEmergency', notice => notice.hidden), true, 'A different concern can be entered without returning home');
    assert.equal(await page.evaluate(() => sessionStorage.getItem('mryoda:care-notes-emergency')), null);
    await page.$eval('[name="bookingSlot"]:not(:disabled)', input => input.click());
    assert.equal(await page.$eval('#next', button => button.disabled), false, 'Corrected non-red-flag notes permit Continue with a valid slot');
    await page.evaluate(() => window.MryodaCareSearch.setEmergencyActive(true));
    await page.waitForSelector('[role="alert"] a[href="tel:108"]');
    assert.equal(await page.evaluate(() => sessionStorage.getItem('mryoda:care-emergency')), '1');
    assert.equal(await page.evaluate(() => Object.values(sessionStorage).some(value => value.includes('chest pain'))), false);
    for (const route of bookingPages) {
      await page.goto(`${base}/care-flows/${route}`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[role="alert"] a[href="tel:108"]');
      assert.equal(await page.$eval('main', el => el.hidden && el.inert), true, route);
      await page.reload({ waitUntil: 'domcontentloaded' });
      assert.equal(await page.$eval('main', el => el.hidden && el.inert), true, `${route} reload`);
    }
    // A new booking URL cannot bypass the emergency flag in the main-site host.
    const step = encodeURIComponent('doctor-profile.html?id=1');
    await page.goto(`${base}/find-doctors/flow/?step=${step}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[role="alert"] a[href="tel:108"]');
    await page.waitForFunction(() => {
      const header = document.querySelector('header')?.getBoundingClientRect();
      const notice = document.querySelector('[data-care-emergency-notice]')?.getBoundingClientRect();
      return header && notice && notice.top >= header.bottom - 1;
    });
    assert.equal(await page.$eval('iframe', frame => frame.inert && getComputedStyle(frame).display === 'none'), true);
    // Recovery must require an explicit non-empty search, not clearing the field.
    await page.goto(base + '/find-doctors/', { waitUntil: 'domcontentloaded' });
    const search = 'input[aria-label="Search symptoms, conditions, doctors, tests or medicines"]';
    await page.waitForFunction(() => document.querySelector('iframe')?.contentDocument?.querySelector('.hero-home')?.style.display === 'none');
    await page.waitForSelector(search);
    await page.$eval(search, el => el.focus());
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => sessionStorage.getItem('mryoda:care-emergency')), '1');
    await page.type(search, 'fever'); await page.keyboard.press('Enter');
    await page.waitForFunction(() => sessionStorage.getItem('mryoda:care-emergency') === null);
    assert.equal(await page.evaluate(() => sessionStorage.getItem('mryoda:care-screened')), null);
    // Verify parent and embedded document see the same cleared state.
    await page.waitForFunction(() => document.querySelector('iframe')?.contentDocument?.querySelector('#careEmergencyNotice')?.getAttribute('role') === 'note');
    await page.goto(`${base}/find-doctors/flow/?step=appointment-booking.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('iframe')?.contentWindow?.location.pathname.endsWith('/appointment-booking.html'));
    const pendingFrame = page.frames().find(frame => frame.url().endsWith('/appointment-booking.html'));
    assert.ok(pendingFrame);
    await pendingFrame.waitForSelector('[data-care-screen="no"]');
    assert.equal(await pendingFrame.$eval('main', el => el.hidden && el.inert), true);
    await pendingFrame.click('[data-care-screen="no"]');
    await page.waitForFunction(() => !!document.querySelector('iframe')?.contentDocument?.querySelector('main textarea'));
    const bookingFrame = page.frames().find(frame => frame.url().endsWith('/appointment-booking.html'));
    assert.ok(bookingFrame);
    await bookingFrame.type('main textarea', 'breathlessness');
    await bookingFrame.waitForSelector('#careNotesEmergency:not([hidden]) a[href="tel:108"]');
    assert.equal(await page.$eval('iframe', frame => !frame.inert && getComputedStyle(frame).display !== 'none'), true, 'Hosted appointment keeps the inline warning visible');
    assert.equal(await bookingFrame.$eval('#next', button => button.disabled), true);
    await bookingFrame.evaluate(() => { sessionStorage.removeItem('mryoda:care-notes-emergency'); window.MryodaCareSearch.setEmergencyActive(true); });
    await page.waitForSelector('[role="alert"] a[href="tel:108"]');
    assert.equal(await page.$eval('iframe', frame => frame.inert && getComputedStyle(frame).display === 'none'), true);
    await page.goto(base + '/find-doctors/v2/', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[role="alert"] a[href="tel:108"]');
    assert.equal(await page.$$eval('a[href*="/find-doctors/flow/"]', links => links.filter(link => link.getBoundingClientRect().width > 0 && link.getBoundingClientRect().height > 0).length), 0);
    await page.goto(base + '/care-flows/doctor-profile.html?id=1&symptoms=slurred+speech', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[role="alert"] a[href="tel:108"]');
    assert.equal(await page.$eval('main', el => el.hidden && el.inert), true);
    await page.goto(base + '/care-flows/find-doctors.html', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => { sessionStorage.removeItem('mryoda:care-emergency'); sessionStorage.removeItem('mryoda:care-screened'); });
    for (const answer of ['yes', 'unsure']) {
      await page.goto(base + '/care-flows/doctor-listing.html?specialty=Cardiology', { waitUntil: 'domcontentloaded' });
      assert.equal(await page.$eval('main', el => el.hidden && el.inert), true);
      await page.click(`[data-care-screen="${answer}"]`);
      await page.waitForSelector('[role="alert"] a[href="tel:108"]');
      assert.equal(await page.$eval('main', el => el.hidden && el.inert), true);
      assert.equal(await page.$eval('.care-emergency-screen', el => el.open), false);
      await page.evaluate(() => sessionStorage.removeItem('mryoda:care-emergency'));
    }
    await page.evaluate(() => sessionStorage.setItem('mryoda:care-screened', '1'));
    await page.goto(base + '/find-doctors/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('iframe')?.contentDocument?.querySelector('.hero-home')?.style.display === 'none');
    await page.waitForFunction(() => !!document.querySelector('a[href*="Cardiology"]'));
    const heroHref = await page.evaluate(() => [...document.querySelectorAll('a[href*="Cardiology"]')].find(link => link.textContent.includes('Cardiology'))?.href);
    assert.ok(heroHref?.includes('screen%3D1'), heroHref);
    await page.goto(heroHref, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('iframe')?.contentWindow?.location.pathname.endsWith('/doctor-listing.html'));
    assert.equal(await page.$eval('iframe', frame => frame.contentDocument.querySelector('main').hidden && frame.contentDocument.querySelector('.care-emergency-screen').open), true, 'Hero Cardiology link must re-open safety check');
    assert.equal(await page.evaluate(() => sessionStorage.getItem('mryoda:care-screened')), null);
    await page.evaluate(() => window.MryodaCareSearch?.setEmergencyActive?.(true) || sessionStorage.setItem('mryoda:care-emergency', '1'));
    await page.goto(base + '/find-doctors/', { waitUntil: 'domcontentloaded' });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-care-emergency-notice] a[href*="#home-search"]');
    await page.waitForFunction(() => document.querySelector('iframe#home-search')?.contentDocument?.querySelector('.hero-home')?.style.display === 'none');
    assert.equal(await page.$eval('[data-care-emergency-notice] a[href*="#home-search"]', el => el.textContent.includes('Browse specialties')), true, 'Emergency state must offer a clear different-concern route after refresh');
    await page.$eval('[data-care-emergency-notice] a[href*="#home-search"]', link => link.click());
    await page.waitForFunction(() => location.pathname === '/find-doctors/' && location.hash === '#home-search' && sessionStorage.getItem('mryoda:care-emergency') === null && !!document.querySelector('iframe#home-search')?.contentDocument?.querySelector('#home-search [data-spec="Cardiology"]'));
    assert.equal(await page.$eval('iframe#home-search', el => getComputedStyle(el).display !== 'none'), true, 'Version 1 specialty choices must become visible for a different concern');
    await page.$eval('iframe#home-search', el => el.contentDocument.querySelector('#home-search [data-spec="Cardiology"]').click());
    await page.waitForFunction(() => document.querySelector('iframe')?.contentDocument?.querySelector('.care-emergency-screen')?.open);
    assert.equal(await page.$eval('iframe', frame => frame.contentDocument.querySelector('main').hidden), true, 'New specialty entry must ask the safety question again');
    await page.goto(base + '/care-flows/doctor-listing.html?specialty=Cardiology', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => sessionStorage.setItem('mryoda:care-emergency', '1'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-care-different-concern]');
    await page.click('[data-care-different-concern]');
    await page.waitForFunction(() => location.pathname.endsWith('/find-doctors.html') && sessionStorage.getItem('mryoda:care-emergency') === null);
    assert.equal(await page.$eval('#home-search', el => !el.hidden), true, 'Standalone recovery must show specialty choices');
    await page.evaluate(() => sessionStorage.setItem('mryoda:care-screened', '1'));
    await page.goto(base + '/care-flows/appointment-booking.html', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('main textarea');
    await page.$eval('[name="bookingSlot"]:not(:disabled)', input => input.click());
    await page.$eval('main textarea', field => { field.value = 'slurred speech'; });
    await page.$eval('#next', button => { button.disabled = false; button.click(); });
    await page.waitForSelector('#careNotesEmergency:not([hidden]) a[href="tel:108"]');
    assert.equal(new URL(page.url()).pathname, '/care-flows/appointment-booking.html', 'Continue must recheck a note even without an input event');
    assert.equal(await page.$eval('main', el => el.hidden || el.inert), false);
    assert.equal(await page.$eval('#next', button => button.disabled), true);
    assert.deepEqual(errors, [], `${width}px runtime errors`);
    console.log(`PASS ${width}px: required safety check, yes/unsure emergency routing, no continuation, consultation-note interception, direct routes, reload, host/frame synchronization and recovery`);
    await page.close();
  }
} finally { await browser.close(); }
