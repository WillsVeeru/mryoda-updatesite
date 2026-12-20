import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('public/care-flows');
const server = createServer(async (req, res) => {
  const file = path.resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' })[path.extname(file)] || 'application/octet-stream');
    res.end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const width of [1440, 390]) {
    const page = await browser.newPage();
    await page.setViewport({ width, height: 900 });
    // Catalog fixtures have only these public providers; no neurologists exist.
    const cases = [
      ['General Physician', [1, 2, 9]], ['Cardiology', [3]],
      ['Dermatology', [4]], ['Gynaecology', [5]], ['Neurology', []], ['Paediatrics', []],
    ];
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const open = async (specialty, city = 'Hyderabad') => {
      await page.goto(`${base}/doctor-listing.html?${new URLSearchParams({ specialty, city })}`, { waitUntil: 'domcontentloaded' });
      const screen = await page.$('.care-emergency-screen[open]');
      if (screen) await page.click('[data-care-screen="no"]');
      await page.waitForSelector('#specialtyFilter');
    };
    const check = async (specialty, ids, city = 'Hyderabad') => {
      const state = await page.evaluate(() => ({
        ids: [...document.querySelectorAll('.doctor-list-card')].map(card => Number(card.querySelector('[data-doc]').dataset.doc)),
        selected: document.getElementById('specialtyFilter').value,
        count: document.getElementById('count').textContent,
        heading: document.querySelector('main h1').textContent,
        empty: document.querySelector('.empty-results')?.textContent,
        specialties: [...document.querySelectorAll('.listing-doctor-identity p:not(.doctor-registration)')].map(el => el.firstChild.textContent),
      }));
      assert.deepEqual(state.ids, ids, `${width}px ${specialty} in ${city}`);
      assert.equal(state.selected, specialty);
      assert.equal(state.count, `${ids.length} ${specialty} ${ids.length === 1 ? 'doctor' : 'doctors'} found`);
      assert.ok(state.heading.includes(city));
      assert.ok(state.specialties.every(value => value === specialty));
      if (!ids.length) assert.ok(state.empty);
    };
    for (const [specialty, ids] of cases) { await open(specialty); await check(specialty, ids); }

    // A stale saved specialty must not override an explicit listing URL.
    await page.evaluate(() => sessionStorage.setItem('yodaDraft', JSON.stringify({ specialty: 'Dermatology', city: 'Mumbai' })));
    await open('Cardiology'); await check('Cardiology', [3]);
    await page.reload({ waitUntil: 'domcontentloaded' }); await check('Cardiology', [3]);
    await open('  cardiology  '); await check('Cardiology', [3]);
    await open('unknown-specialty'); await check('General Physician', [1, 2, 9]);

    await open('General Physician', 'Mumbai'); await check('General Physician', [], 'Mumbai');
    assert.match(await page.$eval('.empty-results', el => el.textContent), /No General Physician doctors listed in Mumbai/);
    await page.$eval('#clear', el => el.click()); await check('General Physician', [], 'Mumbai');

    // Narrowing and clearing optional filters must keep the selected specialty.
    await open('General Physician');
    await page.select('#gender', 'Female'); await check('General Physician', [1, 9]);
    await page.select('#exp', '15'); await check('General Physician', []);
    assert.match(await page.$eval('.empty-results', el => el.textContent), /Clear one or more filters/);
    await page.$eval('#clear', el => el.click()); await check('General Physician', [1, 2, 9]);
    await page.select('#sort', 'Most experienced'); await check('General Physician', [1, 9, 2]);
    await open('Cardiology');
    await page.select('#gender', 'Male'); await check('Cardiology', []);
    await page.$eval('#clear', el => el.click()); await check('Cardiology', [3]);
    await page.select('#lang', 'Telugu'); await check('Cardiology', []);
    await page.$eval('#clear', el => el.click()); await check('Cardiology', [3]);

    // Exercise the visible specialty dropdown, including the mobile filter sheet.
    if (width < 1025) {
      await page.click('#mobileFilters');
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.filter-panel')).transform === 'matrix(1, 0, 0, 1, 0, 0)');
    }
    await page.click('.specialty-filter .custom-select-trigger');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
      page.click('.specialty-filter .custom-select-option[data-index="3"]'),
    ]);
    await check('Neurology', []);
    assert.equal(new URL(page.url()).searchParams.get('specialty'), 'Neurology');
    assert.equal(new URL(page.url()).searchParams.get('city'), 'Hyderabad');
    await page.$eval('#clear', el => el.click()); await check('Neurology', []);

    // Regression for the precise entry point raised by the product head.
    await page.goto(`${base}/find-doctors.html`, { waitUntil: 'domcontentloaded' });
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
      page.evaluate(() => [...document.querySelectorAll('button[data-spec]')].find(el => el.textContent === 'Headache').click()),
    ]);
    await check('Neurology', []);
    assert.match(await page.$eval('.empty-results', el => el.textContent), /No Neurology doctors listed in Hyderabad/);
    assert.equal(new URL(page.url()).searchParams.get('specialty'), 'Neurology');
    assert.deepEqual(errors, []);
    console.log(`PASS ${width}px: specialty, city, counts, empty states, reload, saved state, optional filters, clear, dropdown and Headache route`);
    await page.close();
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
