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
 for(const width of [1440,390]){
  const page=await browser.newPage();await page.setViewport({width,height:900});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/doctor-listing.html`,{waitUntil:'networkidle2'});
  await page.waitForSelector('#consultationFilter');
  for(const value of ['All','Clinic','Online-Video','Online-Audio','Priority-Video','Priority-Audio']){
   await page.select('#consultationFilter',value);
   const valid=await page.evaluate(value=>{
    const {mode,callType}=listingConsultationFilter();
    const expected=doctors.filter(d=>mode==='All'||d.modes.includes(mode)).map(d=>d.id).sort();
    const cards=[...document.querySelectorAll('.doctor-list-card')];
    const actual=cards.map(card=>Number(card.querySelector('[data-doc]').dataset.doc)).sort();
    return JSON.stringify(actual)===JSON.stringify(expected) && cards.every(card=>{
     const d=doctors.find(d=>d.id===Number(card.querySelector('[data-doc]').dataset.doc));
     return singleConsultationDoctor(d)||card.querySelector('.doctor-booking strong').textContent===money(consultationStartingFee(d,mode,callType));
    }) && (value==='All'||document.querySelector('[data-filter="consultationFilter"]')?.textContent.includes(document.getElementById('consultationFilter').selectedOptions[0].textContent));
   },value);
   if(!valid)throw new Error('Filter or pricing mismatch: '+value);
  }
  if(width<1025){await page.click('#mobileFilters');await page.waitForFunction(()=>{const chip=document.querySelector('[data-filter="consultationFilter"]'),r=chip.getBoundingClientRect();return r.top>=0&&r.bottom<innerHeight})}
  await page.click('[data-filter="consultationFilter"]');
  if(width<1025)await page.click('.filter-sheet-close');
  if(!await page.$eval('#consultationFilter',el=>el.value==='All'))throw new Error('Chip removal failed');
  await page.select('#consultationFilter','Online-Audio');
  await page.$eval('input[name="mode"][value="Clinic"]',el=>{el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}))});
  if(!await page.$eval('#consultationFilter',el=>el.value==='All'))throw new Error('Sidebar did not reset conflicting filter');
  await page.select('#consultationFilter','Priority-Audio');
  await page.$eval('#clear',el=>el.click());
  if(!await page.$eval('#consultationFilter',el=>el.value==='All'))throw new Error('Clear all failed');
  await page.select('#consultationFilter','Online-Audio');
  const toolbar=await page.$('.listing-toolbar');await toolbar.screenshot({path:`tmp/consultation-filter-${width}.png`});
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  if(overflow)throw new Error('Horizontal page overflow');
  await page.click('.doctor-actions button:not(.outline)');
  await page.waitForSelector('input[name="profileConsultation"][value="Online-Audio"]');
  if(!await page.$eval('input[name="profileConsultation"][value="Online-Audio"]',el=>el.checked))throw new Error('Filtered call preference lost');
  if(errors.length)throw new Error(errors.join('\n'));
  console.log(JSON.stringify({width,filters:6,prices:'matched',clearAndChips:'passed',profileHandoff:'audio preserved',overflow:false}));await page.close();
 }
}finally{await browser.close();server.close()}
