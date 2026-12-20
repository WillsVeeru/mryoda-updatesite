import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 for(const width of [1440,390]) for(const route of ['/find-doctors/','/find-doctors/v2/']) {
  const page=await browser.newPage();await page.setViewport({width,height:900});
  await page.goto('http://localhost:3000'+route,{waitUntil:'domcontentloaded'});
  if(route==='/find-doctors/')await page.waitForFunction(()=>document.querySelector('iframe')?.contentDocument?.querySelector('.hero-home')?.style.display==='none');
  await page.waitForSelector('[data-care-emergency-notice]');
  const bounds=await page.evaluate(()=>{
   const hero=document.querySelector('h1').closest('section').firstElementChild.firstElementChild.getBoundingClientRect();
   const notice=document.querySelector('[data-care-emergency-notice]').getBoundingClientRect();
   return {hero:{left:hero.left,right:hero.right},notice:{left:notice.left,right:notice.right}};
  });
  assert.ok(Math.abs(bounds.hero.left-bounds.notice.left)<1&&Math.abs(bounds.hero.right-bounds.notice.right)<1,JSON.stringify(bounds));
  console.log('PASS',width,route,JSON.stringify(bounds));await page.close();
 }
} finally {await browser.close()}
