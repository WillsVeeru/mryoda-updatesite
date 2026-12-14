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
  const page=await browser.newPage();await page.setViewport({width,height:900});
  const origin=`http://127.0.0.1:${server.address().port}`;
  await page.goto(origin+'/doctor-listing.html',{waitUntil:'networkidle2'});
  await page.evaluate(()=>{
   const draft={doctorId:1,mode:'Online',callType:'Video',patientId:'self',specialty:'General Physician',city:'Hyderabad',date:new Date(Date.now()+86400000).toISOString().slice(0,10),time:'10:00 AM'};
   sessionStorage.setItem('yodaDraft',JSON.stringify(draft));sessionStorage.setItem('yodaConfirmation',JSON.stringify({...draft,id:'STYLE-CHECK',total:800,discount:0,payment:'paid',status:'upcoming'}));
  });
  for(const [index,file] of ['appointment-booking','patient-selection','checkout-payment'].entries()){
   await page.evaluate(()=>{const draft=JSON.parse(sessionStorage.getItem('yodaDraft'));draft.time='10:00 AM';sessionStorage.setItem('yodaDraft',JSON.stringify(draft))});
   await page.goto(origin+'/'+file+'.html',{waitUntil:'networkidle2'});await page.waitForSelector('.progress');
   const result=await page.$eval('.progress',(progress,index)=>{
    const items=[...progress.children],active=progress.querySelector('.active'),completed=[...progress.querySelectorAll('.complete')],upcoming=[...progress.querySelectorAll('span:not(.active)')].filter(el=>el.parentElement===progress);
    return {correct:items.length===3&&completed.length===index&&(!active?index===3:getComputedStyle(active).backgroundColor==='rgb(8, 113, 31)'&&getComputedStyle(active).color==='rgb(255, 255, 255)'&&active.getAttribute('aria-current')==='step')&&completed.every(el=>getComputedStyle(el).backgroundColor==='rgba(53, 179, 74, 0.1)'&&getComputedStyle(el).color==='rgb(8, 113, 31)'&&getComputedStyle(el.querySelector('i')).backgroundColor==='rgba(53, 179, 74, 0.2)')&&upcoming.every(el=>getComputedStyle(el).backgroundColor==='rgb(255, 255, 255)'),fits:progress.scrollWidth<=progress.clientWidth+1};
   },index);
   if(!result.correct||!result.fits)throw new Error(JSON.stringify({width,file,...result}));
   const pills=await page.$('.progress');await pills.screenshot({path:`tmp/checkout-tabs-${file}-${width}.png`});
  }
  console.log(JSON.stringify({width,steps:3,active:'#08711f',completed:'#35b34a1a',completedNumber:'#35b34a33',upcoming:'neutral',currentStep:'accessible',overflow:false}));await page.close();
 }
}finally{await browser.close();server.close()}
