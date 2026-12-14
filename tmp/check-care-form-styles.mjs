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
 for(const width of [1440,768,390]){
  const page=await browser.newPage();await page.setViewport({width,height:1000});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/doctor-listing.html`,{waitUntil:'networkidle2'});
  const white=await page.$eval('.specialty-filter',el=>getComputedStyle(el).backgroundColor==='rgb(255, 255, 255)');
  const noArrow=await page.$eval('.doctor-actions button:only-child',el=>['none','normal','""'].includes(getComputedStyle(el,'::after').content));
  if(!white||!noArrow)throw new Error('Speciality background or CTA arrow is incorrect');
  if(width<1025){await page.click('#mobileFilters');await page.waitForFunction(()=>getComputedStyle(document.querySelector('.filter-panel')).transform==='matrix(1, 0, 0, 1, 0, 0)');await page.screenshot({path:`tmp/form-filter-${width}.png`});await page.click('.filter-sheet-close');await page.waitForFunction(()=>getComputedStyle(document.querySelector('.filter-panel')).visibility==='hidden')}
  const toolbar=await page.$('.listing-toolbar');await toolbar.screenshot({path:`tmp/form-toolbar-${width}.png`});
  for(const file of ['doctor-listing','appointment-booking','patient-selection','checkout-payment','my-appointments']){
   await page.evaluate(()=>sessionStorage.setItem('yodaDraft',JSON.stringify({doctorId:1,mode:'Online',callType:'Video',patientId:'self',date:new Date(Date.now()+2*86400000).toISOString().slice(0,10),time:'10:00 AM',specialty:'General Physician',city:'Hyderabad'})));
   await page.goto(`http://127.0.0.1:${server.address().port}/${file}.html`,{waitUntil:'networkidle2'});
   if(file==='appointment-booking')await page.waitForSelector('.demo-call-choice');
   const check=await page.evaluate(()=>{
    const selector='input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="hidden"]):not([type="file"]):not(#bookingOtherDate),.custom-select-trigger,textarea';
    const fields=[...document.querySelectorAll('main '+selector.split(',').join(',main '))].filter(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&s.opacity!=='0'});
    return {fontSizes:[...new Set(fields.map(el=>getComputedStyle(el).fontSize))],incorrect:fields.filter(el=>el.tagName!=='TEXTAREA'&&Math.abs(el.getBoundingClientRect().height-48)>1).map(el=>({id:el.id,tag:el.tagName,height:el.getBoundingClientRect().height})),overflow:document.documentElement.scrollWidth>innerWidth};
   });
   if(check.fontSizes.some(size=>size!==(width<=650?'16px':'14px'))||check.incorrect.length||check.overflow)throw new Error(JSON.stringify({width,file,...check}));
   if(file==='appointment-booking')await page.screenshot({path:`tmp/form-booking-${width}.png`,fullPage:true});
  }
  await page.evaluate(()=>modal('Form style check','<label>Name<input type="text"></label><label>Relationship<select><option>Self</option></select></label><label>Notes<textarea></textarea></label>'));
  await page.waitForSelector('dialog .custom-select-trigger');
  const dialogCorrect=await page.evaluate(()=>[...document.querySelectorAll('dialog[open] label')].every(label=>getComputedStyle(label).fontSize==='14px')&&[...document.querySelectorAll('dialog[open] input,dialog[open] .custom-select-trigger')].every(el=>el.getBoundingClientRect().height===48));
  if(!dialogCorrect||errors.length)throw new Error(JSON.stringify({width,dialogCorrect,errors}));
  console.log(JSON.stringify({width,whiteSpeciality:true,ctaArrow:false,pagesChecked:5,fieldHeight:48,labelSize:14,fieldText:width<=650?16:14,dialog:'passed',overflow:false}));await page.close();
 }
}finally{await browser.close();server.close()}
