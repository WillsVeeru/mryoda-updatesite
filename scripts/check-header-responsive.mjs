import puppeteer from 'puppeteer-core';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const page=await browser.newPage();
 await page.goto(process.argv[2] || 'http://127.0.0.1:3002/find-doctors/',{waitUntil:'networkidle2'});
 for(const width of [2560,1920,1680,1600,1536,1480,1440,1408,1366,1280,1024,768,390,320]){
  await page.setViewport({width,height:900});
  const result=await page.evaluate(()=>{
   const header=document.querySelector('header'),pill=header.querySelector('.site-header-links').parentElement,bounds=pill.getBoundingClientRect();
   const controls=[...pill.querySelectorAll('a,button')].filter(e=>e.getBoundingClientRect().width&&getComputedStyle(e).visibility!=='hidden');
   const clipped=controls.filter(e=>{const r=e.getBoundingClientRect();return r.left<bounds.left-1||r.right>bounds.right+1}).map(e=>e.textContent||e.getAttribute('aria-label'));
   const nav=header.querySelector('nav'),links=[...nav.querySelectorAll('a')].map(e=>e.textContent);
   return {clipped,links,navVisible:getComputedStyle(nav).display!=='none',overflow:document.documentElement.scrollWidth>innerWidth};
  });
  if(result.clipped.length)throw new Error(`${width}: clipped ${JSON.stringify(result)}`);
  if(result.links.indexOf('My Health')>result.links.indexOf('Find Doctors'))throw new Error('Wrong navigation order');
  if(!process.argv[2] && width>=1280 && !result.navVisible)throw new Error(`Laptop navigation hidden at ${width}px`);
  console.log(`${width}px: controls fit; full navigation ${result.navVisible?'visible':'in menu'}`);
 }
}finally{await browser.close()}
