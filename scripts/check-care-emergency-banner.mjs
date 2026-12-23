import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';

const base = process.env.CARE_TEST_URL || 'http://localhost:3000';
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage();
    await page.setViewport({ width, height: 900 });
    await page.goto(`${base}/find-doctors/?q=fever`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-care-emergency-notice]');
    assert.equal(await page.$eval('[data-care-emergency-notice]', el => el.hidden), true);
    await page.goto(`${base}/find-doctors/?q=chest%20pain`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('[data-care-emergency-notice]')?.hidden === false);
    await page.goto(`${base}/care-flows/find-doctors.html`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => window.MryodaCareSearch.setEmergencyActive(false));
    assert.equal(await page.$eval('#careEmergencyNotice', el => el.hidden), true);
    await page.type('#q', 'fever');
    await page.click('#find');
    assert.equal(await page.$eval('#careEmergencyNotice', el => el.hidden), true);
    await page.$eval('#q', el => { el.value = 'chest pain'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.click('#find');
    await page.waitForFunction(() => document.querySelector('#careEmergencyNotice')?.hidden === false);
    console.log(`PASS ${width}px: emergency notice appears only for red-flag search`);
    await page.close();
  }
} finally {
  await browser.close();
}
