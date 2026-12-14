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
 for (const width of [390]) {
  const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width,height:1000});
  await page.goto(`http://127.0.0.1:${server.address().port}/my-appointments.html?site-account=1`,{waitUntil:'networkidle2'});
  await page.waitForSelector('article[data-order-card] .appointment-primary');
  const result=await page.evaluate(()=>({cards:[...document.querySelectorAll('#list article')].map(c=>({id:c.dataset.appointmentId,styled:!!c.dataset.orderCard,patient:c.querySelector('.appointment-patient')?.textContent,details:c.querySelector('.appointment-card-details')?.innerText,actions:c.querySelector('.appointment-card-actions')?.innerText,width:c.getBoundingClientRect().width})),overflow:document.documentElement.scrollWidth>innerWidth}));
  if(result.overflow||result.cards.some(c=>!c.styled||!c.patient||!c.actions))throw Error(JSON.stringify(result));
  await page.screenshot({path:`tmp/appointment-orders-${width}.png`,fullPage:true});
  const more=await page.$('article[data-order-card] .appointment-more summary');if(more){await more.click();await page.waitForSelector('.appointment-more[open]');}
    const view=await page.$('article[data-appointment-id="MY-DOC-20496"] .appointment-view');
  if(!view)throw Error('Missing View details');
  await Promise.all([page.waitForNavigation({waitUntil:'networkidle2'}),view.click()]);
  await page.waitForSelector('.appointment-extra-details');
  if(await page.$$eval('#list article',nodes=>nodes.length)!==1)throw Error('Details must show one appointment');
  if(!await page.$('.appointment-extra-details .clinic-directions'))throw Error('Missing clinic directions');
  await page.click('[data-act="pending"]');await page.waitForSelector('dialog[open]');
  await page.evaluate(()=>document.querySelector('dialog').close());
  await page.screenshot({path:`tmp/appointment-details-${width}.png`,fullPage:true});
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Details overflow');
  await page.goto(`http://127.0.0.1:${server.address().port}/appointment-details.html?id=missing&site-account=1`,{waitUntil:'networkidle2'});
  await page.waitForSelector('.appointment-not-found');
    await page.goto(`http://127.0.0.1:${server.address().port}/appointment-details.html?id=MY-DOC-20482&site-account=1`,{waitUntil:'networkidle2'});
  await page.waitForSelector('.appointment-extra-details');
  if(await page.$('.clinic-directions'))throw Error('Remote appointment has clinic directions');
  await page.click('.appointment-more summary');await page.click('[data-act="reschedule"]');await page.waitForSelector('#demoManage');
  await page.evaluate(()=>document.querySelector('dialog').close());
  await page.goto(`http://127.0.0.1:${server.address().port}/appointment-details.html?id=MY-DOC-20430&site-account=1`,{waitUntil:'networkidle2'});
  await page.waitForSelector('.appointment-extra-details');await page.click('[data-act="summary"]');await page.waitForSelector('.prescription-preview');
  if(errors.length)throw Error(errors.join('\n'));console.log(width,JSON.stringify(result));await page.close();
 }
}finally{await browser.close();server.close();}



