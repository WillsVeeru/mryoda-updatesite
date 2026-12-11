import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url);
const puppeteer=require('puppeteer-core');

const base = process.env.TEST_URL || 'http://localhost:3046';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(`${page.url()}: ${e.message}`));
const account = { user: { name: 'Sam Rivera', email: 'family-checkout@example.test', member: false }, members: [
  { id: 'test-self', name: 'Sam Rivera', relation: 'Myself', age: '36', gender: 'Female' },
  { id: 'test-mother', name: 'Maria Rivera', relation: 'Parent', age: '64', gender: 'Female' },
], addresses: [] };
async function open(plan = 'premium', region = 'USA', width = 1440) {
  await page.setViewport({ width, height: 1000 });
  // Seed this isolated browser on a same-origin text page, without starting unrelated home-page scripts.
  await page.goto(`${base}/robots.txt`, { waitUntil: 'load' });
  await page.evaluate(({ account, region }) => {
    localStorage.clear();sessionStorage.clear();
    localStorage.setItem('mryoda_country', region);
    localStorage.setItem(region === 'USA' ? 'mryoda_account_v1_USA' : 'mryoda_account_v1', JSON.stringify(account));
  }, { account, region });
  await page.goto(`${base}/membership/checkout/?plan=${plan}&region=${region.toLowerCase()}`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('[data-pay]');
}
async function clickHandle(el) {
  await el.evaluate(e => e.scrollIntoView({behavior:'instant',block:'center'}));
  await new Promise(r=>setTimeout(r,350));
  const hit=await el.evaluate(e=>{const r=e.getBoundingClientRect();const h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {target:e.textContent,hit:h?.textContent?.slice(0,80),same:e===h||e.contains(h),rect:{x:r.x,y:r.y,w:r.width,h:r.height}}});
  if(!hit.same){console.log("WAITING FOR OVERLAY",JSON.stringify(hit));await new Promise(r=>setTimeout(r,800));}
  await el.click();
  await new Promise(r=>setTimeout(r,100));
}
async function clickSelector(selector) { await clickHandle(await page.$(selector)); }
async function clickText(text, selector = 'button') {
  const el = await page.waitForFunction((text, selector) => [...document.querySelectorAll(selector)].find(e => e.textContent.trim() === text), {}, text, selector);
  await clickHandle(el.asElement());
  await el.dispose();
}
async function fill(label, value) {
  const el = await page.waitForFunction(label => [...document.querySelectorAll('label')].find(e => e.firstChild?.textContent.trim() === label)?.querySelector('input'), {}, label);
  const input = el.asElement();
  await input.evaluate(e => e.scrollIntoView({behavior:'instant',block:'center'}));
  await input.focus();
  await input.evaluate(e => e.select());
  await input.press('Backspace');
  await input.type(value, {delay: 20});
  assert.equal(await input.evaluate(e => e.value), label === 'Card number' ? value.replace(/(\d{4})(?=\d)/g, '$1 ') : label === 'Expiry' ? `${value.slice(0,2)}/${value.slice(2)}` : value, `Field: ${label}`);
  await el.dispose();
}
async function total(value) {
  await page.waitForFunction(value => document.querySelector('[data-pay]')?.textContent.trim() === `Pay ${value}`, {}, value);
}
async function checkbox(index) { const checks = await page.$$('[role="checkbox"]'); await clickHandle(checks[index]); }
async function visit(name) { await clickSelector(`[aria-label="Visit details for ${name}"]`); }
async function chooseSlot() {
  const step = await page.$('section[aria-labelledby="us-step-2"]');
  const dates = await step.$$('button');
  for (const date of dates) {
    const text = await date.evaluate(e => e.innerText);
    if (/^(Mon|Tue|Wed|Thu|Fri|Sat)\n/.test(text)) { await clickHandle(date); break; }
  }
  await clickText('8 am - 10 am');
}


const results=[];let pass=1;const out=process.env.TEST_OUTPUT || '/tmp/mryoda-membership-qc';fs.mkdirSync(out,{recursive:true});
const record=(test,data={})=>{results.push({pass,test,...data});console.log('PASS',pass,test);fs.writeFileSync(`${out}/web-verification.json`,JSON.stringify(results,null,2));};
const go=async path=>page.goto(`${base}${path}`,{waitUntil:'networkidle0'});
const saved=()=>page.evaluate(()=>({account:JSON.parse(localStorage.getItem('mryoda_account_v1_USA')),orders:JSON.parse(localStorage.getItem('mryoda_orders_v1'))}));
const body=()=>page.evaluate(()=>document.body.innerText);
async function labSlot(){await clickText('At a labDallas area, 2 locations');await clickText('Mr Yoda CarrolltonCarrollton, TX · Mon-Sat · 6 am-2 pm');assert.equal(await page.evaluate(()=>[...document.querySelectorAll('button')].some(e=>e.textContent.trim()==='5 am - 7 am')),false);await chooseSlot();}
const setDate=async value=>page.$eval('input[type=date]',(e,value)=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,value);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));},value);
try{for(pass=1;pass<=2;pass++){
 const width=pass===1?1440:390;
 await open('premium','USA',width);await checkbox(1);await total('$598');await fill('Street address','20 Family Lane');await fill('City','New York');await fill('State','NY');await fill('ZIP','10001');await chooseSlot();await page.reload({waitUntil:'networkidle0'});await total('$598');assert.equal(await page.$eval('input[autocomplete="street-address"]',e=>e.value),'20 Family Lane');record('W08 family draft survives reload');await visit('Sam Rivera');await labSlot();record('W07 lab hours respected');await clickSelector('[aria-label="Pay with Apple Pay"]');await page.waitForSelector('[aria-label="Confirmed bookings"]');assert.equal((await saved()).orders.length,2);assert.equal((await saved()).account.members.filter(m=>m.memberships?.length).length,2);
 await go('/account/myhealth');assert.match(await body(),/Visit 1 is booked/);await clickText('Maria Rivera');assert.match(await body(),/Maria Rivera/);assert.match(await body(),/Visit 1 is booked/);await go('/account/orders');assert.match(await body(),/Maria Rivera/);assert.match(await body(),/Sam Rivera/);assert.doesNotMatch(await body(),/₹/);record('W01 both beneficiaries visible in MyHealth and Orders');
 await go('/account');await clickSelector('[aria-label="Open menu"]');await clickText('Sign out');await go('/login');await fill('Email address','family-checkout@example.test');await clickText('Email me a code');await page.type('[aria-label="One-time code"]','123456');await clickText('Log in');await page.waitForFunction(()=>!location.pathname.includes('login'));await new Promise(r=>setTimeout(r,500));let state=await saved();assert.equal(state.account.user.member,true);assert.equal(state.account.user.name,'Sam Rivera');assert.equal(state.account.members.length,2);record('W02 returning sign-in retains membership and family');
 await go('/membership/checkout?plan=premium');await page.waitForSelector('[data-pay]');await total('$0');assert.equal(await page.$$eval('[role=checkbox]:disabled',e=>e.length),2);await clickText('+ Add a family member');await fill('First name','Alex');await fill('Last name','Rivera');await setDate('1990-01-01');await clickText('Male');await clickText('Add person');await total('$299');await labSlot();await clickSelector('[aria-label="Pay with Google Pay"]');await page.waitForSelector('[aria-label="Confirmed bookings"]');assert.equal((await saved()).orders.length,3);await go('/membership/checkout?plan=dna-decoder');await page.waitForSelector('[data-pay]');await total('$499');record('W04 existing members can purchase for family and open panel checkout');
 await open('premium','USA',width);await checkbox(1);await checkbox(0);await labSlot();await clickSelector('[aria-label="Pay with Google Pay"]');await page.waitForSelector('[aria-label="Confirmed bookings"]');state=await saved();assert.equal(state.account.user.member,false);assert.equal(state.account.members.find(m=>m.id==='test-mother').memberships.length,1);assert.equal(state.account.members.find(m=>m.id==='test-self').memberships,undefined);await go('/account/myhealth');await clickText('Maria Rivera');assert.match(await body(),/Visit 1 is booked/);record('W03 family-only entitlement stays with beneficiary');
 await open('premium','USA',width);await clickText('+ Add a family member');await fill('First name','Future');await fill('Last name','Person');await setDate('2030-01-01');await clickText('Male');await clickText('Add person');assert.match(await body(),/not in the future/);assert.equal((await saved()).account.members.length,2);record('W09 future DOB rejected');
 await page.evaluate(()=>{const key='mryoda_account_v1_USA';const a=JSON.parse(localStorage.getItem(key));a.user.dob='1990-01-01';a.user.sex='Female';a.user.member=true;a.user.membershipPlan='premium';a.user.membershipStartedAt=Date.now()-130*86400000;a.user.membershipRenewsAt=Date.now()+235*86400000;localStorage.setItem(key,JSON.stringify(a));localStorage.setItem('mryoda_orders_v1',JSON.stringify([{id:'QC-FIRST',createdAt:Date.now()-120*86400000,country:'USA',items:[{id:'membership:premium-visit-1',name:'Visit 1',qty:1,unit:0,source:'membership',sample:'Blood',memberId:'test-self',memberName:'Sam Rivera',stage:7}],subtotal:0,savings:0,fee:0,total:0,collection:{type:'lab',label:'Carrollton',date:new Date(Date.now()-120*86400000).toISOString().slice(0,10),slot:'8 am - 10 am'},contact:{name:'Sam Rivera',email:'family-checkout@example.test',phone:'+1 2125550100'},payment:{method:'membership'},status:'completed'}]));a.user.phone='+1 2125550100';localStorage.setItem(key,JSON.stringify(a));});
 await go('/account');assert.match(await body(),/1990-01-01/);assert.match(await body(),/Female/);assert.doesNotMatch(await body(),/Mahesh Rao|12 Mar 1994|Awaiting confirmation/);record('W06 profile and membership match saved records');
 await go('/account/myhealth');assert.match(await body(),/Review collection for visit 2/);await clickText('Review collection','a');await page.waitForFunction(()=>location.pathname.includes('/checkout'));await new Promise(r=>setTimeout(r,1000));await clickText('Continue');await clickText('Continue');await page.waitForSelector('input[autocomplete="street-address"]');assert.doesNotMatch(await body(),/Where should we send the kit/);await labSlot();await clickText('Continue');await clickText('Confirm booking');await page.waitForFunction(()=>document.body.innerText.includes('QC-FIRST')||document.body.innerText.includes('confirmed')||document.body.innerText.includes('booked'));await new Promise(r=>setTimeout(r,500));state=await saved();assert.equal(state.orders.length,2);assert.equal(state.orders[0].items[0].id,'membership:premium-visit-2');assert.ok(state.orders[0].collection.date);assert.equal(state.orders[0].total,0);await go('/account/myhealth');assert.match(await body(),/Visit 2 is booked/);record('W05 W10 eligible visit 2 books a real appointment at no extra charge');
 await go('/?biomarker=64#plans');await page.waitForSelector('details[data-biomarker="64"][open]');assert.equal(await page.$$eval('[data-biomarker]',e=>e.length),164);record('W11 member search opens selected biomarker');
 await page.screenshot({path:`${out}/pass-${pass}-search.png`,fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);record('responsive and runtime checks',{width,errors:[...errors]});
 await page.evaluate(()=>{localStorage.setItem('mryoda_country','India');localStorage.setItem('mryoda_account_v1',JSON.stringify({user:{name:'India QC',email:'india-qc@example.test'},members:[],addresses:[]}));});await go('/account/orders');assert.doesNotMatch(await body(),/QC-FIRST|Sam Rivera/);record('USA orders stay separate when switching to India');
}
assert.equal(errors.length,0,errors.join('\n'));}catch(e){console.error(await body());await page.screenshot({path:`${out}/failure.png`,fullPage:true});throw e;}finally{await browser.close();}
