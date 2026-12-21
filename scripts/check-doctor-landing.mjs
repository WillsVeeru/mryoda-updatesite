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
    await page.goto(`${base}/find-doctors/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#feeling-heading');
    assert.equal(await page.$('iframe'), null, 'Main landing must use the v2 layout');
    assert.equal(await page.$eval('#feeling-heading', el => el.textContent), 'Start with how you feel.');
    assert.equal(await page.$$eval('section[aria-labelledby="feeling-heading"] button', nodes => nodes.length), 6);
    assert.match(await page.$eval('#insights-heading', el => el.textContent), /health insights/);
    assert.match(await page.$eval('section[aria-labelledby="insights-heading"]', el => el.textContent), /reports and genetic insights.*consent/i);
    assert.equal(await page.$eval('section[aria-labelledby="insights-heading"] a', el => el.getAttribute('href')), '#specialties-heading');
    assert.equal(await page.$eval('#doctor-search', el => el.tagName), 'FORM');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2), true, 'Landing must not overflow horizontally');
    await page.$eval('section[aria-labelledby="feeling-heading"] button', nodes => nodes.click());
    await page.waitForFunction(() => document.querySelector('#doctor-search input[type="search"]')?.value === 'fever');
    await page.waitForSelector('[role="status"] a');
    const cardiology = await page.$eval('section[aria-labelledby="specialties-heading"] a[href*="Cardiology"]', link => link.href);
    assert.ok(cardiology.includes('screen%3D1'));
    await page.goto(cardiology, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('iframe')?.contentDocument?.querySelector('.care-emergency-screen')?.open);
    assert.deepEqual(errors, []);
    console.log(`PASS ${width}px: main v2 layout, both v1 blocks, concern search, specialty safety check, no horizontal overflow`);
    await page.close();
  }
} finally { await browser.close(); }
