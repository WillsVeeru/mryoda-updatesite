import puppeteer from 'puppeteer-core';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 for(const width of [1440,390]){
 const page=await browser.newPage();await page.setViewport({width,height:1000});
 await page.goto('http://localhost:3000/account/appointments/details/?id=MY-DOC-20482',{waitUntil:'networkidle2',timeout:120000});
 await page.waitForSelector('iframe',{timeout:60000});
 const frame=await (await page.$('iframe')).contentFrame();await frame.waitForSelector('.appointment-details-heading',{timeout:60000});
 if(await page.$('.acc-nav'))throw Error('Details sidebar still visible');
 const heading=await frame.evaluate(()=>{const heading=document.querySelector('.appointment-details-heading'),title=heading.querySelector('h1'),back=heading.querySelector('a');return{title:title.textContent,backLabel:back.getAttribute('aria-label'),backIcon:!!back.querySelector('svg'),titleSize:getComputedStyle(title).fontSize,overflow:document.documentElement.scrollWidth>innerWidth}});
 if(!heading.backIcon||heading.backLabel!=='Back to appointments'||heading.overflow)throw Error(JSON.stringify(heading));
 await page.screenshot({path:`tmp/appointment-account-header-${width}.png`,fullPage:true});
 await frame.click('.medicine-track-back');await page.waitForFunction(()=>location.pathname==='/account/appointments/',{timeout:30000});
 await page.waitForSelector('.acc-nav');console.log(width,heading,'Back navigation and listing sidebar passed');await page.close();
 }
}finally{await browser.close()}
