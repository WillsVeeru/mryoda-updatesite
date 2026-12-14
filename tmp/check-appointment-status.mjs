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
 const page=await browser.newPage();await page.setViewport({width,height:950});
 await page.goto(`http://127.0.0.1:${server.address().port}/appointment-details.html?id=MY-DOC-20482&site-account=1`,{waitUntil:'networkidle2'});
 await page.waitForSelector('.appointment-extra-details');
 const result=await page.evaluate(()=>{
 const pill=document.querySelector('.appointment-details-summary .pill'),grid=document.querySelector('.medicine-details-grid');
 const ref=document.createElement('span');ref.style.cssText='color:color-mix(in srgb,#3f7fc1 62%,#000);background:color-mix(in srgb,#3f7fc1 14%,transparent)';document.body.append(ref);
 const actual=getComputedStyle(pill),expected=getComputedStyle(ref);
 return {color:actual.color===expected.color,background:actual.backgroundColor===expected.backgroundColor,columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,hiddenMode:getComputedStyle(document.querySelector('.appointment-details-summary .appointment-mode')).display==='none',overflow:document.documentElement.scrollWidth>innerWidth};});
 if(!result.color||!result.background||!result.hiddenMode||result.overflow||result.columns!==(width>860?2:1))throw Error(JSON.stringify(result));
 await page.screenshot({path:`tmp/appointment-details-upcoming-${width}.png`,fullPage:true});console.log(width,result);await page.close();
 }
}finally{await browser.close();server.close();}
