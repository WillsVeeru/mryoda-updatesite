import puppeteer from 'puppeteer-core';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 for(const width of [1440,390]){
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width,height:1000});
 await page.goto('http://localhost:3000/find-doctors/v2/',{waitUntil:'networkidle2',timeout:120000});await page.waitForSelector('#doctor-search');
 await page.waitForFunction(()=>[...document.querySelectorAll('main img')].every(i=>i.complete&&i.naturalWidth));
 const hero=await page.evaluate(()=>{const node=document.querySelector('#doctors-heading').closest('section'),r=node.getBoundingClientRect();return{width:r.width,height:r.height,top:r.top,bg:getComputedStyle(node).backgroundColor,vw:innerWidth,vh:innerHeight}});if(Math.abs(hero.width-hero.vw)>1||Math.abs(hero.height-hero.vh)>1||Math.abs(hero.top)>1||hero.bg!=='rgb(234, 227, 214)')throw Error(JSON.stringify(hero));console.log('Hero',hero);
 const check=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,h1:document.querySelector('main h1')?.textContent,broken:[...document.querySelectorAll('main img')].filter(i=>i.complete&&!i.naturalWidth).length,links:document.querySelectorAll('main a').length}));
 if(check.overflow||check.broken||!check.h1)throw Error(JSON.stringify(check));
 await page.screenshot({path:`tmp/find-doctors-v2-${width}.png`,fullPage:true});
 if(width===1440){await page.select('select[aria-label="Specialty"]','Cardiology');await page.select('select[aria-label="City"]','Mumbai');await page.click('#doctor-search button');await page.waitForSelector('iframe');const frame=await(await page.$('iframe')).contentFrame();await frame.waitForFunction(()=>document.querySelector('h1')?.textContent.includes('Cardiology specialists in Mumbai'));}
 if(width===390){await page.click('a[href*="consultation%253DClinic"], a[href*="consultation%3DClinic"]');await page.waitForSelector('iframe');const frame=await(await page.$('iframe')).contentFrame();await frame.waitForFunction(()=>document.querySelector('#consultationFilter')?.value==='Clinic');}
 if(errors.length)throw Error(errors.join('\n'));console.log(width,check);await page.close();
 }
}finally{await browser.close()}


