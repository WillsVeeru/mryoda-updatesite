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
 for(const width of [1440,1024,768,390,320]){
  const page=await browser.newPage();await page.setViewport({width,height:1000});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/doctor-listing.html`,{waitUntil:'networkidle2'});
  await page.waitForSelector('.doctor-consultation-types');
  const first=await page.$('.doctor-list-card');await first.screenshot({path:`tmp/doctor-reference-card-${width}.png`});
  const single=await page.$('[data-listing-call="7"][value="Audio"]');await single.click();
  const singleCard=await single.evaluateHandle(input=>input.closest('.doctor-list-card'));await singleCard.screenshot({path:`tmp/doctor-reference-single-${width}.png`});
  const layout=await page.evaluate(()=>{
   const cards=[...document.querySelectorAll('.doctor-list-card')];
   return {overflow:document.documentElement.scrollWidth>innerWidth, cards:cards.length,contained:cards.every(card=>[...card.querySelectorAll('img,button,[data-consultation-price],.doctor-consultation-types>li')].every(el=>{const r=el.getBoundingClientRect(),p=card.getBoundingClientRect();return r.left>=p.left-1&&r.right<=p.right+1})),green:[...document.querySelectorAll('.doctor-actions button:not(.outline)')].every(button=>getComputedStyle(button).backgroundColor==='rgb(47, 182, 74)')};
  });
  if(layout.overflow||!layout.contained||!layout.green||errors.length)throw new Error(JSON.stringify({width,...layout,errors}));
  console.log(JSON.stringify({width,...layout}));await page.close();
 }
}finally{await browser.close();server.close()}
