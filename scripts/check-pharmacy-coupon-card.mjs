import puppeteer from "puppeteer-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
const root = path.resolve("public/care-flows");
const server = createServer(async (req, res) => {
  const file = path.resolve(root, "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  try {
    const body = await readFile(file);
    res.setHeader("Content-Type", ({ ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml" })[path.extname(file)] || "application/octet-stream");
    res.end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
try {
 for(const width of [1440,768,390,320]){
  const context=await browser.createBrowserContext(),page=await context.newPage();await page.setViewport({width,height:1000});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/epaharmacy.html`,{waitUntil:'networkidle2'});
  await page.evaluate(()=>{addToCart(MEDICINES.find(m=>m.price>=100).id);goToCart()});
  await page.waitForFunction(()=>document.body.dataset.page==='cart');
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.$eval('#couponToggle',button=>button.scrollIntoView({block:'center',behavior:'instant'}));
  const initial=await page.$eval('#couponToggle',button=>{
   const style=getComputedStyle(button);
   return button.querySelector('strong').textContent==='Coupons for you'&&button.getAttribute('aria-expanded')==='false'&&button.getAttribute('aria-haspopup')==='dialog'&&document.getElementById('couponAvail').textContent==='View available offers for your medicines.'&&style.backgroundColor==='rgb(237, 247, 240)'&&!document.getElementById('couponWrap')&&!document.getElementById('couponInput')&&!document.getElementById('offerBox');
  });
  if(!initial)throw new Error('Coupon card design or inline form removal is incorrect');
  const before=await page.evaluate(()=>billSnapshot().total);
  await page.click('#couponToggle');await page.waitForSelector('#modalBackdrop.open .pharmacy-coupon-popup');
  const popupCorrect=await page.$eval('#modalContent',card=>{
   const r=card.getBoundingClientRect();return card.getAttribute('role')==='dialog'&&card.querySelector('h2').textContent==='Coupons for you'&&card.querySelector('h3').textContent==='YODA10'&&card.querySelector('#couponOfferAction').textContent==='Apply'&&!card.querySelector('.modal-back')&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&document.getElementById('couponToggle').getAttribute('aria-expanded')==='true';
  });
  if(!popupCorrect)throw new Error('Reference coupon popup is incorrect or overflows');
  const popup=await page.$('#modalContent');await popup.screenshot({path:`tmp/pharmacy-coupon-popup-${width}.png`});
  await page.keyboard.press('Tab');
  if(!await page.evaluate(()=>document.activeElement.id==='couponOfferAction'))throw new Error('Coupon action is not keyboard accessible');
  await page.click('#couponOfferAction');
  const applied=await page.evaluate(before=>{
   const bill=billSnapshot();return appliedCoupon==='YODA10'&&document.getElementById('couponAvail').textContent==='YODA10 applied'&&bill.couponDiscount===Math.min(Math.round(bill.subtotal*.1),150)&&bill.total===before-bill.couponDiscount&&!modalIsOpen()&&document.getElementById('couponToggle').getAttribute('aria-expanded')==='false'&&document.activeElement.id==='couponToggle';
  },before);
  if(!applied)throw new Error('Coupon application, discount, or return focus is incorrect');
  await page.click('#couponToggle');
  if(!await page.$eval('#couponOfferAction',button=>button.textContent==='Remove'))throw new Error('Applied coupon must offer Remove');
  await page.click('#couponOfferAction');
  if(!await page.evaluate(before=>!appliedCoupon&&billSnapshot().total===before&&!modalIsOpen()&&document.getElementById('couponAvail').textContent==='View available offers for your medicines.',before))throw new Error('Coupon removal did not restore the total');
  await page.click('#couponToggle');await page.click('#couponOfferAction');
  await page.click('#couponToggle');await page.click('.pharmacy-coupon-popup .modal-close');
  if(!await page.evaluate(()=>!modalIsOpen()&&appliedCoupon==='YODA10'))throw new Error('Close must preserve applied coupon');
  await page.click('#couponToggle');await page.keyboard.press('Escape');
  if(!await page.evaluate(()=>!modalIsOpen()&&document.activeElement.id==='couponToggle'))throw new Error('Escape close/focus failed');
  const invalidRejected=await page.evaluate(()=>applyCoupon('INVALID')===false&&appliedCoupon==='YODA10');
  if(!invalidRejected)throw new Error('An unavailable coupon must not replace the selected valid offer');
  await page.reload({waitUntil:'networkidle2'});await page.waitForFunction(()=>document.body.dataset.page==='cart');
  if(!await page.$eval('#couponToggle',button=>button.getAttribute('aria-expanded')==='false'&&document.getElementById('couponAvail').textContent==='YODA10 applied'))throw new Error('Saved coupon state is inconsistent');
  if(errors.length)throw new Error(errors.join('\n'));
  console.log(JSON.stringify({width,inlineForm:'removed',popup:'reference matched',applyRemove:'passed',discount:'passed',keyboardAndFocus:'passed',savedState:'passed',overflow:false}));await context.close();
 }
}finally{await browser.close();server.close()}
