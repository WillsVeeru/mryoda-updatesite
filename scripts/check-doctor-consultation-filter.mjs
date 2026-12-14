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
  const openSheet=async()=>{
    await page.click('#mobileFilters');
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.filter-panel')).transform==='matrix(1, 0, 0, 1, 0, 0)');
  };
  const closeSheet=async()=>{
    await page.click('.filter-sheet-close');
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.filter-panel')).visibility==='hidden');
  };
  const correctLocation=await page.$eval('#consultationFilter',select=>innerWidth<=1024?!!select.closest('.consultation-filter-mobile')&&!select.closest('.listing-toolbar'):!!select.closest('.listing-toolbar'));
  if(!correctLocation)throw new Error('Consultation filter is in the wrong responsive location');
  if(width<1025){
   await page.click('#quickConsultationSummary');
   await page.click('#quickConsultationMenu input[value="Clinic"]');
   await page.click('#quickConsultationMenu input[value="Online-Video"]');
   const quickMatches=await page.evaluate(()=>[...document.getElementById('consultationFilter').selectedOptions].map(option=>option.value).join('|')==='Clinic|Online-Video' && [...document.querySelectorAll('#consultationFilterMenu input:checked')].map(input=>input.value).join('|')==='Clinic|Online-Video');
   if(!quickMatches)throw new Error('Mobile quick selections did not sync to filter sheet');
   await page.keyboard.press('Escape');
   await openSheet();
   await page.click('#consultationFilterMenu input[value="Clinic"]');
   if(!await page.$eval('#quickConsultationSummary',button=>button.textContent==='Standard video'))throw new Error('Sheet change did not sync to mobile quick filter');
   await closeSheet();
   await page.$eval('#clear',button=>button.click());
   if(!await page.$eval('#quickConsultationSummary',button=>button.textContent==='All consultation types'))throw new Error('Clear all did not reset mobile quick filter');
  }

  for(const value of ['All','Clinic','Online-Video','Online-Audio','Priority-Video','Priority-Audio']){
   await page.select('#consultationFilter',value);
   const valid=await page.evaluate(value=>{
    const {mode,callType,choices}=listingConsultationFilter();
    const expected=doctors.filter(d=>choices.length?choices.some(choice=>d.modes.includes(choice.mode)):mode==='All'||d.modes.includes(mode)).map(d=>d.id).sort();
    const cards=[...document.querySelectorAll('.doctor-list-card')];
    const actual=cards.map(card=>Number(card.querySelector('[data-doc]').dataset.doc)).sort();
    return JSON.stringify(actual)===JSON.stringify(expected) && cards.every(card=>{
     const d=doctors.find(d=>d.id===Number(card.querySelector('[data-doc]').dataset.doc));
     return singleConsultationDoctor(d)||card.querySelector('.doctor-booking strong').textContent===money(consultationStartingFee(d,mode,callType,choices));
    }) && (value==='All'||document.querySelector('[data-filter="consultationFilter"]')?.textContent.includes(document.getElementById('consultationFilter').selectedOptions[0].textContent));
   },value);
   if(!valid)throw new Error('Filter or pricing mismatch: '+value);
  }
  await page.select('#consultationFilter','All');
  if(width<1025)await openSheet();else await page.click('#consultationFilterSummary');
  await page.click('#consultationFilterMenu input[value="Clinic"]');
  await page.click('#consultationFilterMenu input[value="Online-Video"]');
  const multipleCorrect=await page.evaluate(()=>{
   const selected=[...document.getElementById('consultationFilter').selectedOptions].map(option=>option.value);
   const cards=[...document.querySelectorAll('.doctor-list-card')];
   const expected=doctors.filter(d=>d.modes.includes('Clinic')||d.modes.includes('Online')).map(d=>d.id).sort();
   const actual=cards.map(card=>Number(card.querySelector('[data-doc]').dataset.doc)).sort();
   return selected.join('|')==='Clinic|Online-Video' && JSON.stringify(actual)===JSON.stringify(expected) &&
    document.querySelectorAll('[data-filter="consultationFilter"]').length===2 &&
    (innerWidth<=1024?document.querySelector('.filter-panel').classList.contains('filter-sheet-open'):document.getElementById('consultationFilterSummary').closest('.consultation-multiselect').classList.contains('open')) &&
    cards.every(card=>{const d=doctors.find(d=>d.id===Number(card.querySelector('[data-doc]').dataset.doc)),filter=listingConsultationFilter();return singleConsultationDoctor(d)||card.querySelector('.doctor-booking strong').textContent===money(consultationStartingFee(d,filter.mode,filter.callType,filter.choices))});
  });
  if(!multipleCorrect)throw new Error('Multiple consultation choices must match either offered type and show the matching minimum fee');
  await page.screenshot({path:`tmp/consultation-multiple-${width}.png`,fullPage:false});
  if(width>=1025)await page.keyboard.press('Escape');
  await page.click('[data-filter="consultationFilter"][data-value="Clinic"]');
  if(width<1025)await closeSheet();
  const preserved=await page.$eval('#consultationFilter',select=>[...select.selectedOptions].map(option=>option.value).join('|')==='Online-Video');
  if(!preserved)throw new Error('Removing one chip must preserve the other selection');
  await page.select('#consultationFilter','Priority-Audio');
  if(width<1025)await openSheet();
  await page.click('[data-filter="consultationFilter"]');
  if(width<1025)await closeSheet();
  if(!await page.$eval('#consultationFilter',el=>el.value==='All'))throw new Error('Chip removal failed');
  if(await page.$('input[name="mode"]'))throw new Error('Duplicate mode filter remains in the sidebar');
  await page.select('#consultationFilter','Priority-Audio');
  await page.$eval('#clear',el=>el.click());
  if(!await page.$eval('#consultationFilter',el=>el.value==='All'))throw new Error('Clear all failed');
  await page.select('#consultationFilter','Clinic','Online-Audio');
  await page.setViewport({width:width===1440?390:1440,height:900});
  await page.waitForFunction(()=>{const select=document.getElementById('consultationFilter');return innerWidth<=1024?!!select.closest('.consultation-filter-mobile'):!!select.closest('.listing-toolbar')});
  if(!await page.$eval('#consultationFilter',select=>[...select.selectedOptions].map(option=>option.value).join('|')==='Clinic|Online-Audio'))throw new Error('Resizing lost consultation selections');
  await page.setViewport({width,height:900});
  await page.waitForFunction(()=>{const select=document.getElementById('consultationFilter');return innerWidth<=1024?!!select.closest('.consultation-filter-mobile'):!!select.closest('.listing-toolbar')});
  await page.select('#consultationFilter','Online-Audio');
  const toolbar=await page.$('.listing-toolbar');await toolbar.screenshot({path:`tmp/consultation-filter-${width}.png`});
  if(width<1025){
   const aligned=await page.evaluate(()=>{
    const filter=document.getElementById('mobileFilters').getBoundingClientRect(),sort=document.querySelector('.listing-sort .custom-select-trigger').getBoundingClientRect();
    return Math.abs(filter.top-sort.top)<1 && Math.abs(filter.height-sort.height)<1 && filter.right<=sort.left;
   });
   if(!aligned)throw new Error('Filters and sort controls are not aligned');
  }
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  if(overflow)throw new Error('Horizontal page overflow');
  await page.click('.doctor-actions button:not(.outline)');
  await page.waitForSelector('input[name="profileConsultation"][value="Online-Audio"]');
  if(!await page.$eval('input[name="profileConsultation"][value="Online-Audio"]',el=>el.checked))throw new Error('Filtered call preference lost');
  if(errors.length)throw new Error(errors.join('\n'));
  console.log(JSON.stringify({width,filters:6,multiple:'OR matching; individual chip removal',responsive:'synced mobile quick filter + sheet; aligned filter/sort row; resize preserves state',prices:'matched',clearAndChips:'passed',profileHandoff:'audio preserved',overflow:false}));await page.close();
 }
}finally{await browser.close();server.close()}
