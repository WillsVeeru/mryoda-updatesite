import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const base = process.env.TEST_URL || 'http://localhost:3046';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(`${page.url()}: ${e.message}`));
const account = { user: { name: 'Sam Rivera', email: 'family-checkout@example.test', member: false }, members: [
  { id: 'test-self', name: 'Sam Rivera', relation: 'Myself', age: '36', gender: 'Female' },
  { id: 'test-mother', name: 'Maria Rivera', relation: 'Parent', age: '64', gender: 'Female' },
], addresses: [] };
async function open(plan = 'premium', region = 'USA', width = 1440) {
  await page.setViewport({ width, height: 1000 });
  // Seed this isolated browser on a same-origin text page, without starting unrelated home-page scripts.
  await page.goto(`${base}/robots.txt`, { waitUntil: 'load' });
  await page.evaluate(({ account, region }) => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('mryoda_country', region);
    localStorage.setItem(region === 'USA' ? 'mryoda_account_v1_USA' : 'mryoda_account_v1', JSON.stringify(account));
  }, { account, region });
  await page.goto(`${base}/membership/checkout/?plan=${plan}&region=${region.toLowerCase()}`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('[data-pay]');
}
async function clickHandle(el) {
  await el.evaluate(e => e.scrollIntoView({behavior:'instant',block:'center'}));
  await el.click();
}
async function clickSelector(selector) { await clickHandle(await page.$(selector)); }
async function clickText(text, selector = 'button') {
  const el = await page.waitForFunction((text, selector) => [...document.querySelectorAll(selector)].find(e => e.textContent.trim() === text), {}, text, selector);
  await clickHandle(el.asElement());
  await el.dispose();
}
async function fill(label, value) {
  const el = await page.waitForFunction(label => [...document.querySelectorAll('label')].find(e => e.firstChild?.textContent.trim() === label)?.querySelector('input'), {}, label);
  const input = el.asElement();
  await input.evaluate(e => e.scrollIntoView({behavior:'instant',block:'center'}));
  await input.focus();
  await input.evaluate(e => e.select());
  await input.press('Backspace');
  await input.type(value, {delay: 20});
  assert.equal(await input.evaluate(e => e.value), label === 'Card number' ? value.replace(/(\d{4})(?=\d)/g, '$1 ') : label === 'Expiry' ? `${value.slice(0,2)}/${value.slice(2)}` : value, `Field: ${label}`);
  await el.dispose();
}
async function total(value) {
  await page.waitForFunction(value => document.querySelector('[data-pay]')?.textContent.trim() === `Pay ${value}`, {}, value);
}
async function checkbox(index) { const checks = await page.$$('[role="checkbox"]'); await clickHandle(checks[index]); }
async function visit(name) { await clickSelector(`[aria-label="Visit details for ${name}"]`); }
async function chooseSlot() {
  const step = await page.$('section[aria-labelledby="us-step-2"]');
  const dates = await step.$$('button');
  for (const date of dates) {
    const text = await date.evaluate(e => e.innerText);
    if (/^(Mon|Tue|Wed|Thu|Fri|Sat)\n/.test(text)) { await clickHandle(date); break; }
  }
  await clickText('8 am - 10 am');
}
try {
  await open();
  await total('$299');
  await checkbox(1);
  await total('$598');
  assert.match(await page.$eval('aside', e => e.textContent), /\$798/);
  assert.match(await page.$eval('aside', e => e.textContent), /- \$200/);
  await fill('Street address', '20 Family Lane');
  await fill('City', 'New York'); await fill('State', 'NY'); await fill('ZIP', '10001');
  await chooseSlot();
  await visit('Sam Rivera');
  assert.equal(await page.$eval('input[autocomplete="street-address"]', e => e.value), '');
  await clickText('At a labDallas area, 2 locations');
  await clickText('Mr Yoda CarrolltonCarrollton, TX · Mon-Sat · 6 am-2 pm');
  await clickSelector('[data-pay]');
  await page.waitForFunction(() => document.querySelector('[role="alert"]')?.textContent.includes('Sam Rivera: Choose a day'));
  await chooseSlot();
  await visit('Maria Rivera');
  assert.equal(await page.$eval('input[autocomplete="street-address"]', e => e.value), '20 Family Lane');
  await fill('ZIP', '');
  await clickSelector('[aria-label="Pay with Apple Pay"]');
  await page.waitForFunction(() => document.querySelector('[role="alert"]')?.textContent.includes('Maria Rivera: Enter the collection address'));
  await fill('ZIP', '10001'); await chooseSlot();
  await checkbox(1); await total('$299');
  await checkbox(1); await total('$598');
  assert.equal(await page.$eval('input[autocomplete="street-address"]', e => e.value), '20 Family Lane');
  await checkbox(0); await checkbox(1); await total('$0');
  await clickSelector('[data-pay]');
  await page.waitForFunction(() => document.querySelector('[role="alert"]')?.textContent.includes('Choose at least one'));
  await checkbox(0); await checkbox(1); await total('$598');
  await fill('Card number', '4242424242424242'); await fill('Expiry', '1230'); await fill('CVC', '123'); await fill('Billing ZIP', '75201');
  await clickSelector('[data-pay]');
  await page.waitForSelector('[aria-label="Confirmed bookings"]');
  if (process.env.SCREENSHOT_PATH) {
    await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
    await new Promise(resolve => setTimeout(resolve, 500));
    await page.screenshot({path:process.env.SCREENSHOT_PATH,fullPage:true});
  }
  const confirmation = await page.$eval('[aria-label="Confirmed bookings"]', e => e.textContent);
  assert.match(confirmation, /Sam Rivera/); assert.match(confirmation, /Maria Rivera/); assert.match(confirmation, /\$598/);
  const order = await page.evaluate(() => JSON.parse(localStorage.getItem('mryoda_usa_order_v2')));
  assert.equal(order.total, 598); assert.equal(order.visits.length, 2);
  assert.equal(order.visits[0].mode, 'lab'); assert.equal(order.visits[1].line1, '20 Family Lane');
  console.log('PASS: family totals, separate home/lab visits, validation, remove/re-add, empty selection, card confirmation and saved order');

  await open('premium', 'USA', 390);
  await clickText('+ Add a family member');
  await fill('First name', 'Alex'); await fill('Last name', 'Rivera');
  await page.$eval('input[type="date"]', e => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, '1990-01-01'); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
  await clickText('Male'); await clickText('Add person');
  await total('$598');
  assert.equal(await page.$$eval('[role="checkbox"][aria-checked="true"]', e => e.length), 2);
  await clickSelector('[aria-label="Pay with Apple Pay"]');
  await page.waitForFunction(() => document.querySelector('[role="alert"]')?.textContent.includes('Sam Rivera'));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  console.log('PASS: mobile family creation, automatic selection, express-payment validation, no horizontal overflow');

  await open('dna-decoder');
  assert.equal(await page.$$eval('[role="checkbox"]', e => e.length), 0);
  await total('$499');
  await fill('Street address', '100 Kit Lane'); await fill('City', 'Dallas'); await fill('State', 'TX'); await fill('ZIP', '75201');
  await clickSelector('[aria-label="Pay with Google Pay"]');
  await page.waitForSelector('[aria-label="Confirmed bookings"]');
  assert.match(await page.$eval('[aria-label="Confirmed bookings"]', e => e.textContent), /Kit ships to 100 Kit Lane/);
  console.log('PASS: specialist panel remains single-person kit checkout');

  await open('premium', 'India');
  assert.equal(await page.$$eval('[role="checkbox"]', e => e.length), 0);
  assert.match(await page.$eval('[data-pay]', e => e.textContent), /₹/);
  assert.equal(errors.length, 0, errors.join('\n'));
  console.log('PASS: India checkout unchanged; no browser runtime errors');
} catch (error) {
  console.error(await page.evaluate(() => ({ url: location.href, pay: document.querySelector('[data-pay]')?.textContent, checks: [...document.querySelectorAll('[role=checkbox]')].map(e => ({text:e.textContent,on:e.getAttribute('aria-checked')})), alerts:[...document.querySelectorAll('[role=alert]')].map(e=>e.textContent) })));
  await page.screenshot({path:'/tmp/mryoda-family-failure.png'});
  throw error;
} finally { await browser.close(); }
