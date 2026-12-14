import puppeteer from 'puppeteer-core';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 for(const width of [1440,768,390,320]){
 const page=await browser.newPage();await page.setViewport({width,height:950});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:3000/account/appointments/details/?id=MY-DOC-20482',{waitUntil:'networkidle2',timeout:90000});
 const frame=await (await page.waitForSelector('iframe')).contentFrame();await frame.waitForSelector('.appointment-recent-section');
 const check=await frame.evaluate(()=>{const cancel=document.querySelector('.appointment-cancel-section'),recent=document.querySelector('.appointment-recent-section');return{cancelBeforeRecent:cancel.nextElementSibling===recent,leftAligned:Math.abs(cancel.querySelector('button').getBoundingClientRect().left-cancel.getBoundingClientRect().left)<2,cancelInActions:!!document.querySelector('.appointment-detail-actions [data-act="cancel"]'),count:recent.querySelectorAll('li').length,current:recent.querySelector('[aria-current="page"]')?.textContent,overflow:document.documentElement.scrollWidth>innerWidth}});
 if(!check.leftAligned||!check.cancelBeforeRecent||check.cancelInActions||check.count<2||!check.current.includes('MY-DOC-20482')||check.overflow)throw Error(JSON.stringify(check));
 await frame.click('.appointment-cancel-section [data-act="cancel"]');await frame.waitForSelector('#demoManage');await frame.evaluate(()=>document.querySelector('dialog').close());
 await page.screenshot({path:`tmp/appointment-recent-${width}.png`,fullPage:true});
 const nextId=await frame.evaluate(()=>new URL(document.querySelector('.appointment-recent-link:not([aria-current])').href).searchParams.get('id'));await frame.click('.appointment-recent-link:not([aria-current])');await page.waitForFunction(id=>new URLSearchParams(location.search).get('id')===id,{},nextId);
 await page.waitForFunction(id=>document.querySelector('iframe')?.contentDocument?.querySelector('.appointment-recent-link[aria-current]')?.textContent.includes(id),{},nextId);
 if(errors.length)throw Error(errors.join('\n'));console.log(width,check,'Recent appointment navigation passed');await page.close();
 }
}finally{await browser.close()}



