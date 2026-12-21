import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';

const base = process.env.CARE_TEST_URL || 'http://localhost:3000';
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage();
    await page.setViewport({ width, height: 900 });
    await page.goto(`${base}/care-flows/my-appointments.html`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => sessionStorage.setItem('mryoda:care-emergency', '1'));
    for (const route of ['/care-flows/my-appointments.html', '/care-flows/appointment-details.html?id=MY-DOC-20430']) {
      await page.goto(base + route, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('main');
      assert.equal(await page.$('#careEmergencyNotice'), null, `${route} should not show a red-flag banner`);
      assert.equal(await page.$eval('main', el => el.hidden || el.inert), false, `${route} must remain accessible`);
    }
    for (const route of ['/account/appointments/', '/account/appointments/details/?id=MY-DOC-20430']) {
      await page.goto(base + route, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.querySelector('iframe')?.contentDocument?.querySelector('main'));
      assert.equal(await page.$('[data-care-emergency-notice]'), null, `${route} host should not show a red-flag banner`);
      assert.equal(await page.$eval('iframe', frame => !!frame.contentDocument.querySelector('#careEmergencyNotice')), false, `${route} iframe should not show a red-flag banner`);
    }
    await page.goto(`${base}/care-flows/doctor-listing.html?specialty=Cardiology&screen=1`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#careEmergencyNotice[role="alert"] a[href="tel:108"]');
    assert.equal(await page.$eval('main', el => el.hidden && el.inert), true, 'New booking remains blocked during the emergency state');
    console.log(`PASS ${width}px: account appointments and details stay accessible; new booking remains guarded`);
    await page.close();
  }
} finally { await browser.close(); }
