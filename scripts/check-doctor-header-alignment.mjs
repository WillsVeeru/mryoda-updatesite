import puppeteer from "puppeteer-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
const root = path.resolve("public/care-flows");
const hostMarkup=`<!doctype html><html><head><style>*{box-sizing:border-box}body{margin:0}header{position:sticky;top:0;padding:12px clamp(20px,4.5vw,64px) 0;display:flex;justify-content:center;background:#fff;z-index:10}.site-header-pill{width:100%;max-width:calc(1680px - 2*clamp(20px,4.5vw,64px));height:64px;border:1px solid #ddd;border-radius:32px}iframe{display:block;width:100%;height:3000px;border:0}</style></head><body><header><div class="site-header-pill">Mr. Yoda</div></header><iframe src="/find-doctors.html"></iframe><script>
const frame=document.querySelector('iframe');
function viewport(){const r=frame.getBoundingClientRect(),h=document.querySelector('header').getBoundingClientRect().bottom,pill=document.querySelector('.site-header-pill').getBoundingClientRect(),root=frame.contentDocument?.documentElement;if(root)root.style.setProperty('--care-content-width',pill.width+'px');frame.contentWindow.postMessage({type:'care-flow:viewport',height:innerHeight,width:innerWidth,top:Math.max(0,-r.top),headerHeight:76,visibleTop:Math.max(0,h-r.top),visibleHeight:Math.max(0,Math.min(r.height,innerHeight-r.top)-Math.max(0,h-r.top))},location.origin)}
frame.addEventListener('load',viewport);addEventListener('resize',viewport);addEventListener('message',event=>{if(event.source===frame.contentWindow&&event.data?.type==='care-flow:height'&&frame.style.height!==event.data.height+'px'){frame.style.height=event.data.height+'px';requestAnimationFrame(viewport)}});
</script></body></html>`;
const server = createServer(async (req, res) => {
  if(req.url==='/alignment-host'){res.setHeader('Content-Type','text/html');res.end(hostMarkup);return}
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
 const page=await browser.newPage(),origin=`http://127.0.0.1:${server.address().port}`;
 for(const width of [1920,1440,1024,768,390,320]){
  await page.setViewport({width,height:900});
  await page.goto(origin+'/alignment-host',{waitUntil:'networkidle2'});
  const frame=await page.waitForFrame(f=>f.url().endsWith('/find-doctors.html'));
  for(const file of ['find-doctors','doctor-listing','doctor-profile','appointment-booking']){
   await frame.evaluate(()=>sessionStorage.setItem('yodaDraft',JSON.stringify({doctorId:1,mode:'Online',callType:'Video',patientId:'self',city:'Hyderabad',specialty:'General Physician',date:new Date(Date.now()+2*86400000).toISOString().slice(0,10),time:'10:00 AM'})));
   await frame.goto(origin+'/'+file+'.html',{waitUntil:'networkidle2'});
   await page.waitForFunction(()=>{const frame=document.querySelector('iframe'),doc=frame.contentDocument,wrap=doc?.querySelector('main .wrap');if(!wrap||!doc.documentElement.style.getPropertyValue('--care-content-width'))return false;const pill=document.querySelector('.site-header-pill').getBoundingClientRect(),offset=frame.getBoundingClientRect().left;return [...doc.querySelectorAll('main .wrap')].every(el=>{const r=el.getBoundingClientRect();return Math.abs(r.left+offset-pill.left)<1&&Math.abs(r.right+offset-pill.right)<1})});
   const overflow=await frame.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
   if(overflow)throw new Error('Aligned flow overflows: '+width+' '+file);
  }
  console.log(JSON.stringify({width,pages:4,headerEdges:'aligned',overflow:false}));
 }
 // Standalone fallback uses the same shared header gutters without a host.
 await page.goto(origin+'/doctor-listing.html',{waitUntil:'networkidle2'});
 const fallback=await page.$eval('main .wrap',el=>{const r=el.getBoundingClientRect(),gutter=Math.max(20,Math.min(innerWidth*.045,64)),expected=Math.min(innerWidth,1680)-2*gutter;return Math.abs(r.width-expected)<1});
 if(!fallback)throw new Error('Standalone shared-gutter fallback failed');await page.close();
}finally{await browser.close();server.close()}
