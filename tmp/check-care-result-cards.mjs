import puppeteer from 'puppeteer-core';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{for(const width of [1440,390]){
 const page=await browser.newPage();await page.setViewport({width,height:1000});
 await page.goto('http://localhost:3000/find-doctors/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('iframe')?.contentDocument?.querySelector('.hero-home')?.style.display==='none');
 const input='input[aria-label="Search symptoms, conditions, doctors, tests or medicines"]';
 await page.waitForSelector(input);await page.type(input,'fever');await page.keyboard.press('Enter');
 const panel=await page.waitForSelector('[aria-label="Care search results"]');
 await panel.screenshot({path:`tmp/care-result-cards-${width}.png`});
 const layout=await panel.evaluate(el=>({cards:el.querySelectorAll('a').length,columns:getComputedStyle(el.querySelector('[class*="resultGrid"]')).gridTemplateColumns,overflow:el.scrollWidth>el.clientWidth}));
 if(layout.cards!==4||layout.overflow)throw Error(JSON.stringify(layout));console.log(width,JSON.stringify(layout));await page.close();
}}finally{await browser.close()}
