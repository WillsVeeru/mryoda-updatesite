import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';

const base = process.env.CARE_TEST_URL || 'http://localhost:3000';
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage();
    await page.setViewport({ width, height: 900 });
    await page.goto(`${base}/?region=india#my-health-cases`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#explore-testing a[href="/find-doctors/"]');
    assert.match(await page.$eval('#explore-testing a[href="/find-doctors/"]', el => el.textContent), /Consult a doctor/);
    await page.waitForSelector('#mh-tab-chronic');
    await new Promise(resolve => setTimeout(resolve, 5200));
    assert.equal(await page.$eval('#mh-tab-chronic', el => el.getAttribute('aria-selected')), 'true', 'LDL example stays selected for the India demo');
    const cardiology = await page.$eval('a', () => [...document.querySelectorAll('a')].find(el => el.textContent.trim() === 'Talk to a cardiologist')?.getAttribute('href'));
    assert.match(cardiology || '', /specialty%3DCardiology.*screen%3D1/);
    assert.equal(await page.$eval('a', () => [...document.querySelectorAll('a')].find(el => el.textContent.trim() === 'Share with your doctor')?.getAttribute('href')), '/find-doctors/');
    assert.equal(await page.$eval('a', () => getComputedStyle([...document.querySelectorAll('a')].find(el => el.textContent.trim() === 'Share with your doctor')).backgroundColor), 'rgb(67, 209, 104)');
    assert.equal(await page.$eval('a', () => Math.round([...document.querySelectorAll('a')].find(el => el.textContent.trim() === 'Share with your doctor').getBoundingClientRect().height)), 44);
    assert.match(await page.$eval('body', el => el.textContent), /Can I consult a doctor\?/);
    assert.match(await page.$eval('body', el => el.textContent), /Can I order medicines\?/);
    console.log(`PASS ${width}px: homepage care feedback`);
    await page.close();
  }
} finally {
  await browser.close();
}
