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
    await page.goto(`http://127.0.0.1:${server.address().port}/doctor-listing.html`,{waitUntil:'networkidle2'});
    await page.waitForSelector('[data-listing-call="8"]');
    await page.click('[data-listing-call="8"][value="Audio"]');
    const card=await page.$('[data-listing-call="8"]');
    const parent=await card.evaluateHandle(node=>node.closest('.doctor-list-card'));
    await parent.screenshot({path:`tmp/compact-consultation-${width}.png`});
    const layout=await page.evaluate(()=>[...document.querySelectorAll('[data-consultation-price] label')].every(label=>{
      const name=label.querySelector('span').getBoundingClientRect(),price=label.querySelector('strong').getBoundingClientRect();
      return Math.abs((name.top+name.height/2)-(price.top+price.height/2))<2 && name.right<=price.left;
    }));
    if(!layout)throw new Error('Label and price are not aligned');
    const consistency=await page.evaluate(()=>{
      const prices=[...document.querySelectorAll('.doctor-booking strong')];
      const fonts=new Set(prices.map(price=>getComputedStyle(price).fontSize));
      const gaps=[...document.querySelectorAll('.doctor-booking')].map(panel=>{
        const fee=panel.children[1].getBoundingClientRect();
        const button=panel.querySelector('.doctor-actions button').getBoundingClientRect();
        return button.top-fee.bottom;
      });
      const colors=new Set(prices.map(price=>getComputedStyle(price).color));
      const symbolsCorrect=prices.every(price=>{
        const currency=price.querySelector('.price-currency');
        return currency && currency.textContent==='\u20b9' && getComputedStyle(currency).color===getComputedStyle(price).color && Math.abs(parseFloat(getComputedStyle(currency).fontSize)/parseFloat(getComputedStyle(price).fontSize)-.75)<.01;
      });
      return {fontSizes:[...fonts],minimumGap:Math.min(...gaps),colors:[...colors],symbolsCorrect};
    });
    if(consistency.fontSizes.length!==1 || consistency.minimumGap<15 || consistency.colors.length!==1 || !consistency.symbolsCorrect)throw new Error(JSON.stringify(consistency));
    console.log(JSON.stringify({width,sameRow:true,...consistency}));await page.close();
  }
}finally{await browser.close();server.close()}
