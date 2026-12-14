import puppeteer from "puppeteer-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
const root = path.resolve("public/care-flows");
const hostMarkup = `<!doctype html><html><head><style>body{margin:0}header{position:fixed;z-index:50;top:0;left:0;right:0;height:76px;background:#fff;border-bottom:1px solid #ddd}iframe{display:block;width:100%;height:3500px;border:0}footer{height:300px}</style></head><body><header>Mr. Yoda header</header><iframe src="/doctor-listing.html"></iframe><footer>Footer</footer><script>
const frame=document.querySelector('iframe');
function viewport(){const r=frame.getBoundingClientRect(),h=document.querySelector('header').getBoundingClientRect().bottom;frame.contentWindow.postMessage({type:'care-flow:viewport',height:innerHeight,width:innerWidth,top:Math.max(0,-r.top),headerHeight:76,visibleTop:Math.max(0,h-r.top),visibleHeight:Math.max(0,Math.min(r.height,innerHeight-r.top)-Math.max(0,h-r.top))},location.origin)}
addEventListener('message',event=>{if(event.source!==frame.contentWindow)return;if(event.data?.type==='care-flow:height'){if(frame.style.height!==event.data.height+'px')frame.style.height=event.data.height+'px';requestAnimationFrame(viewport)}});
frame.addEventListener('load',viewport);addEventListener('scroll',viewport,{passive:true});addEventListener('resize',viewport);
</script></body></html>`;
const server = createServer(async (req, res) => {
  if(req.url==='/sticky-host'){res.setHeader('Content-Type','text/html');res.end(hostMarkup);return}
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
 const page=await browser.newPage();await page.setViewport({width:1440,height:720});
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const origin=`http://127.0.0.1:${server.address().port}`;
 for(const embedded of [false,true]){
  await page.goto(origin+(embedded?'/sticky-host':'/doctor-listing.html'),{waitUntil:'networkidle2'});
  const frame=embedded?await page.waitForFrame(f=>f.url().endsWith('/doctor-listing.html')):page.mainFrame();
  await frame.waitForSelector('.filter-sheet-scroll');
  for(const top of [700,1100]){
   await page.evaluate(top=>window.scrollTo({top,behavior:'instant'}),top);
   await page.waitForFunction(embedded=>{const frame=embedded?document.querySelector('iframe'):null,doc=frame?frame.contentDocument:document,offset=frame?frame.getBoundingClientRect().top:0,panel=doc.querySelector('.filter-panel').getBoundingClientRect();return Math.abs(panel.top+offset-(embedded?92:16))<2}, {},embedded);
   const fits=await page.evaluate(embedded=>{const iframe=embedded?document.querySelector('iframe'):null,doc=iframe?iframe.contentDocument:document,r=doc.querySelector('.filter-panel').getBoundingClientRect(),offset=iframe?iframe.getBoundingClientRect().top:0;return r.bottom+offset<=innerHeight-14},embedded);
   if(!fits)throw new Error('Sticky filter extends below visible viewport');
  }
  const scrollable=await frame.$eval('.filter-sheet-scroll',el=>el.scrollHeight>el.clientHeight);
  if(!scrollable)throw new Error('Tall filters need an internal scroll area');
  await frame.$eval('.filter-sheet-scroll',el=>el.scrollTop=el.scrollHeight);
  const bottomVisible=await frame.$eval('#lang',el=>{const wrap=el.closest('.custom-select'),r=wrap.getBoundingClientRect(),panel=el.closest('.filter-panel').getBoundingClientRect();return r.top>=panel.top&&r.bottom<=panel.bottom});
  if(!bottomVisible)throw new Error('Last filter is unreachable');
  await frame.click('#lang + .custom-select-trigger');
  const menuFits=await frame.$eval('#lang',el=>{const r=el.closest('.custom-select').querySelector('.custom-select-menu').getBoundingClientRect(),s=el.closest('.filter-sheet-scroll').getBoundingClientRect();return r.top>=s.top-2&&r.bottom<=s.bottom+2});
  if(!menuFits)throw new Error('Sticky filter dropdown is clipped');
  await page.screenshot({path:`tmp/sticky-filters-${embedded?'embedded':'standalone'}.png`});
  await frame.evaluate(()=>document.querySelectorAll('.custom-select.open').forEach(el=>el.classList.remove('open')));
  await page.evaluate(embedded=>{const iframe=embedded?document.querySelector('iframe'):null,doc=iframe?iframe.contentDocument:document,offset=iframe?iframe.getBoundingClientRect().top+scrollY:0,bottom=doc.querySelector('.doctor-layout').getBoundingClientRect().bottom+(iframe?0:scrollY);window.scrollTo({top:offset+bottom-200,behavior:'instant'})},embedded);
  await page.waitForFunction(embedded=>{const iframe=embedded?document.querySelector('iframe'):null,doc=iframe?iframe.contentDocument:document;return doc.querySelector('.filter-panel').getBoundingClientRect().bottom<=doc.querySelector('.doctor-layout').getBoundingClientRect().bottom+2},{},embedded);
  console.log(JSON.stringify({embedded,stickyTop:embedded?92:16,internalScroll:true,lastFilterReachable:true,dropdown:'fits',bottomBoundary:'passed'}));
 }
 if(errors.length)throw new Error(errors.join('\n'));
 await page.close();
}finally{await browser.close();server.close()}
