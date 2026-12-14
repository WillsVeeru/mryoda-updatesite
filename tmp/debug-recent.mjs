import puppeteer from 'puppeteer-core';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 for(const width of [1440,768,390,320]){
 const page=await browser.newPage();await page.setViewport({width,height:950});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:3000/account/appointments/details/?id=MY-DOC-20482',{waitUntil:'networkidle2',timeout:90000});
 const frame=await (await page.waitForSelector('iframe')).contentFrame();await frame.waitForSelector('.appointment-recent-section');
 console.log(await frame.evaluate(async()=>({style:getComputedStyle(document.querySelector('.appointment-cancel-section')).cssText,display:getComputedStyle(document.querySelector('.appointment-cancel-section')).display,justify:getComputedStyle(document.querySelector('.appointment-cancel-section')).justifyContent,rules:[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].map(r=>r.cssText).filter(t=>t.includes('appointment-cancel-section'))}catch{return []}}),tail:(await(await fetch('style.css?fresh=1')).text()).slice(-1000)})));break;
 }
}finally{await browser.close()}
