import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';

const base = process.env.CARE_TEST_URL || 'http://localhost:3000';
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  for (const width of [1440, 390]) {
    for (const route of ['/find-doctors/', '/find-doctors/v2/', '/care-flows/find-doctors.html', '/care-flows/all-specialties.html']) {
      const page = await browser.newPage();
      await page.setViewport({ width, height: 900 });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + route, { waitUntil: 'domcontentloaded' });
      if (route === '/find-doctors/') await page.waitForFunction(() => document.querySelector('iframe')?.contentDocument?.querySelector('.hero-home')?.style.display === 'none');
      const selector = 'input[aria-label="Search symptoms, conditions, doctors, tests or medicines"]';
      await page.waitForSelector(selector);
      await page.waitForFunction(() => {
        const hero = document.querySelector('h1')?.closest('section');
        const notice = document.querySelector('[data-care-emergency-notice]');
        return hero && notice && notice.getBoundingClientRect().top >= hero.getBoundingClientRect().bottom;
      });
      const noticeCount = await page.evaluate(() => {
        const visible = doc => [...doc.querySelectorAll('[data-care-emergency-notice]')].filter(el => el.getClientRects().length > 0).length;
        return visible(document) + [...document.querySelectorAll('iframe')].filter(frame => frame.getClientRects().length > 0).reduce((count, frame) => count + (frame.contentDocument ? visible(frame.contentDocument) : 0), 0);
      });
      assert.equal(noticeCount, 1, `Exactly one notice below the hero: ${width}px ${route}`);
      const search = async query => {
        await page.$eval(selector, input => input.focus());
        await page.keyboard.down('Control'); await page.keyboard.press('A'); await page.keyboard.up('Control');
        await page.keyboard.type(query);
        await page.keyboard.press('Enter');
      };
      for (const [query, expected] of [['Dr. Meera Iqbal', 'Meera Iqbal'], ['fever', 'fever'], ['Lipid Profile', 'Lipid'], ['Telma', 'Telma'], ['abcxyz', 'General Physician']]) {
        await search(query);
        await page.waitForFunction(expected => [...document.querySelectorAll('[role="status"]')].some(el => el.textContent.toLowerCase().includes(expected.toLowerCase()) && el.querySelector('a')), {}, expected);
        const links = await page.$$eval('[role="status"] a', links => links.map(a => a.getAttribute('href')));
        assert.ok(links.length > 0);
        if (query === 'Dr. Meera Iqbal') assert.ok(links[0].includes('id%3D3') || links[0].includes('id=3'), links[0]);
        if (query === 'abcxyz') assert.ok(decodeURIComponent(decodeURIComponent(links[0])).includes('General Physician'), links[0]);
      }
      for (const query of ['chest pain', 'breathlessness', 'slurred speech']) {
        await search(query);
        await page.waitForSelector('[role="alert"] a[href="tel:108"]');
        assert.equal(await page.$$eval('[role="alert"] a', links => links.length), 1);
        assert.equal(await page.$$eval('[role="status"] a', links => links.length), 0);
      }
      await search('abcxyz');
      assert.equal(await page.$$eval('[role="alert"] a[href="tel:108"]', links => links.length), 0);
      assert.deepEqual(errors, [], `${route} ${width}`);
      console.log(`PASS ${width}px ${route}: name, symptom, test, medicine, fallback, emergency and stale-result checks`);
      await page.close();
    }
  }
} finally { await browser.close(); }
