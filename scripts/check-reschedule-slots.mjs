import puppeteer from 'puppeteer-core';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('public/care-flows');
const server=createServer(async(req,res)=>{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}try{res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.writeHead(404).end()}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const page=await browser.newPage();
 for(const width of [1440,390]){
  await page.setViewport({width,height:900});
  await page.goto(`http://127.0.0.1:${server.address().port}/my-appointments.html`,{waitUntil:'networkidle2'});
  await page.evaluate(()=>{
   put('yodaAppointments',[{id:'slot-check',doctorId:1,date:day(3),time:'10:00 AM',mode:'Online'}]);
   modal('Reschedule appointment','<form id="demoManage"><span class="appointment-manage-caption">Appointment slot-check</span><div class="appointment-manage-fields"><label>New date<input id="demoDate" type="date" value="'+day(3)+'"></label><label>Time<input id="demoTime" type="time"></label></div><p id="demoError"></p></form>');
  });
  await page.waitForSelector('.reschedule-slot-list button');
  await page.click('.reschedule-slot-list button');
  if(!await page.$eval('#demoTime',e=>e.value))throw new Error('Slot selection not saved');
  await page.evaluate(()=>{const date=document.getElementById('demoDate');date.value=day(4);date.dispatchEvent(new Event('change'))});
  if(await page.$eval('#demoTime',e=>e.value))throw new Error('Stale slot retained');
  await page.evaluate(()=>{doctors[0].unavailableDates=[day(5)];const date=document.getElementById('demoDate');date.value=day(5);date.dispatchEvent(new Event('change'))});
  if(await page.$('.reschedule-slot-list button'))throw new Error('Unavailable day has slots');
  console.log(`Reschedule slots passed at ${width}px`);
 }
}finally{await browser.close();server.close()}
