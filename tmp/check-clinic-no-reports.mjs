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
try{
 for(const width of [1440,768,390,320]){
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width,height:950});
 await page.goto(`http://127.0.0.1:${server.address().port}/my-appointments.html?site-account=1`,{waitUntil:'networkidle2'});
 await page.waitForSelector('[data-appointment-id="MY-DOC-20482"]');
 await page.evaluate(()=>{const sample=records.find(b=>b.id==='MY-DOC-20482');sample.mode='Clinic';sample.selectedReports=['Complete Blood Count - Sample'];put('yodaAppointments',records)});
 await page.goto(`http://127.0.0.1:${server.address().port}/appointment-details.html?id=MY-DOC-20482&site-account=1`,{waitUntil:'networkidle2'});
 await page.waitForSelector('.appointment-detail-actions');
 const state=await page.evaluate(()=>({actions:[...document.querySelectorAll('.appointment-detail-actions button')].map(n=>n.textContent),menu:!!document.querySelector('.appointment-more'),clinicAction:!!document.querySelector('[data-act="join"]'),reports:!!document.querySelector('.appointment-reports-panel .appointment-view-reports'),overflow:document.documentElement.scrollWidth>innerWidth}));
 if(state.menu||state.clinicAction||state.reports||state.overflow||state.actions.join('|')!=='Download receipt|Reschedule|Cancel appointment')throw Error(JSON.stringify(state));
 await page.click('[data-act="reschedule"]');await page.waitForSelector('#demoManage');await page.evaluate(()=>document.querySelector('dialog').close());
 await page.click('[data-act="cancel"]');await page.waitForFunction(()=>document.querySelector('#demoManage')?.dataset.action==='cancel');await page.evaluate(()=>document.querySelector('dialog').close());
 
 const download=page.waitForEvent?null:null;
 await page.click('[data-act="receipt"]');
 await page.screenshot({path:`tmp/appointment-explicit-actions-${width}.png`,fullPage:true});
  await page.goto(`http://127.0.0.1:${server.address().port}/my-appointments.html?site-account=1`,{waitUntil:'networkidle2'});
 await page.waitForSelector('[data-appointment-id]');
 const clinicReports=await page.evaluate(()=>[...document.querySelectorAll('#list article[data-appointment-id]')].some(c=>{const b=[...records,...appointmentHistory()].find(b=>b.id===c.dataset.appointmentId);return b?.mode==='Clinic'&&!!c.querySelector('[data-demo-reports]')}));
 if(clinicReports)throw Error('Clinic listing still contains reports');
 await page.goto(`http://127.0.0.1:${server.address().port}/appointment-details.html?id=MY-DOC-20508&site-account=1`,{waitUntil:'networkidle2'});await page.waitForSelector('.appointment-reports-panel');
 if(errors.length)throw Error(errors.join('\n'));console.log(width,state);await page.close();
 }
}finally{await browser.close();server.close();}

