import puppeteer from 'puppeteer-core';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{for(const width of [2560,1900,1440,768,390,320]){
const page=await browser.newPage();await page.setViewport({width,height:950});await page.goto('http://localhost:3000/find-doctors/v2/',{waitUntil:'networkidle2',timeout:90000});
const check=await page.evaluate(()=>{const r=document.querySelector('.site-header-pill').getBoundingClientRect();return{left:r.left,right:innerWidth-r.right,centered:Math.abs(r.left-(innerWidth-r.right))<1,overflow:document.documentElement.scrollWidth>innerWidth}});if(!check.centered||check.overflow)throw Error(JSON.stringify(check));console.log(width,check);await page.close();
}}finally{await browser.close()}
