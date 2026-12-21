import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';

const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/account/prescriptions/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('a[href*="MY-DOC-20429"]');
  await page.click('a[href*="MY-DOC-20429"]');
  const details = await page.waitForFrame(frame => frame.url().includes('/care-flows/appointment-details.html'));
  await details.waitForSelector('#buyPrescriptionMedicines');
  assert.equal(await details.$eval('#buyPrescriptionMedicines', button => button.disabled), false);
  assert.match(await details.$eval('[data-prescription-new-list]', element => element.textContent), /Glycomet-GP 1/);
  assert.match(await details.$eval('[data-prescription-new-list]', element => element.textContent), /Atorva 10mg Tablet/);
  assert.match(await details.$eval('[data-prescription-new-list]', element => element.textContent), /Timing\s+Morning/);
  assert.match(await details.$eval('[data-prescription-new-list]', element => element.textContent), /Timing\s+Evening/);
  await details.click('#buyPrescriptionMedicines');
  await page.waitForFunction(() => location.pathname === '/epharmacy/' && location.hash === '#cart');
  const pharmacy = await page.waitForFrame(frame => frame.url().includes('/care-flows/epaharmacy.html'));
  await pharmacy.waitForSelector('#cartRxCard');
  assert.match(await pharmacy.$eval('#cartItems', element => element.textContent), /Glycomet-GP 1/);
  assert.match(await pharmacy.$eval('#cartItems', element => element.textContent), /Atorva 10mg Tablet/);
  assert.match(await pharmacy.$eval('#cartRxCard', element => element.textContent), /Sample prescription linked to this cart/);
  assert.match(await pharmacy.$eval('#cartRxCard', element => element.textContent), /MY-DOC-20429/);
  assert.equal(await pharmacy.$('#cartRxInput'), null, 'Linked consultation must not ask for another upload');
  assert.equal(await pharmacy.$eval('#checkoutBtn', button => button.disabled), false);
  await pharmacy.click('#checkoutBtn');
  await pharmacy.waitForSelector('#checkoutRxCard');
  assert.match(await pharmacy.$eval('#checkoutRxCard', element => element.textContent), /Sample prescription linked/);
  assert.equal(await pharmacy.$('#checkoutRxInput'), null, 'Checkout must retain the linked prescription');
  console.log('Prescription to cart flow passed');
} finally {
  await browser.close();
}
