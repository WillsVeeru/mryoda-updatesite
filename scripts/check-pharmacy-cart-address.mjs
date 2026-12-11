import puppeteer from 'puppeteer-core';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const base='http://127.0.0.1:3002';
try{
 for(const width of [1440,390]){
  const page=await browser.newPage();await page.setViewport({width,height:900});
  await page.goto(base+'/epharmacy/',{waitUntil:'networkidle2'});
  await page.evaluate(()=>localStorage.clear());await page.reload({waitUntil:'networkidle2'});
  let frame=await page.waitForFrame(f=>f.url().includes('epaharmacy.html'));
  await frame.waitForFunction(()=>typeof addToCart==='function');
  await frame.evaluate(()=>addToCart(MEDICINES[0].id));
  await page.waitForFunction(()=>document.querySelector('header button[aria-label="Cart"] span')?.textContent==='1');
  await frame.evaluate(()=>updateQty(MEDICINES[0].id,1));
  await page.waitForFunction(()=>document.querySelector('header button[aria-label="Cart"] span')?.textContent==='2');
  await page.reload({waitUntil:'networkidle2'});
  await page.waitForFunction(()=>document.querySelector('header button[aria-label="Cart"] span')?.textContent==='2');
  frame=await page.waitForFrame(f=>f.url().includes('epaharmacy.html'));
  await page.evaluate(()=>{const frame=document.querySelector('iframe');const grid=frame.contentDocument.getElementById('medGrid');window.scrollTo(0,scrollY+frame.getBoundingClientRect().top+grid.getBoundingClientRect().bottom-innerHeight+100)});
  await frame.waitForFunction(()=>getComputedStyle(document.getElementById('mobileCartBtn')).visibility==='hidden');
  await page.evaluate(()=>scrollBy(0,-400));
  await frame.waitForFunction(()=>!document.getElementById('mobileCartBtn').classList.contains('cart-bar-squeezed')&&getComputedStyle(document.getElementById('mobileCartBtn')).opacity==='1');
  const strip=await frame.$eval('#mobileCartBtn',e=>({show:e.classList.contains('show'),display:getComputedStyle(e).display}));
  if(!strip.show||strip.display==='none')throw new Error('Shop cart strip did not return when scrolling back into products');
  await page.evaluate(()=>scrollTo(0,0));await page.click('header button[aria-label="Cart"]');
  await frame.waitForFunction(()=>document.body.dataset.page==='cart');
  await frame.evaluate(()=>removeFromCart(MEDICINES[0].id));
  await page.waitForFunction(()=>!document.querySelector('header button[aria-label="Cart"] span'));
  await page.goto(base+'/account/orders/medicines/',{waitUntil:'networkidle2'});
  frame=await page.waitForFrame(f=>f.url().includes('site-account=1'));
  await frame.waitForSelector('.ord-card.oc');
  const orderId=await frame.evaluate(()=>orders.find(orderEditable).id);
  await page.goto(base+'/account/orders/medicines/track/?id='+orderId,{waitUntil:'networkidle2'});
  frame=await page.waitForFrame(f=>f.url().includes('order-track=1'));
  await frame.waitForSelector('.medicine-delivery-address button');
  await frame.click('.medicine-delivery-address button');
  await frame.waitForSelector('.medicine-address-editor input');
  await frame.evaluate(id=>{for(const [key,value]of Object.entries({Name:'Shali',House:'42',Street:'Test Road',City:'Hyderabad',Pin:'500016'}))document.getElementById('oe'+key+'-'+id).value=value;saveOrderEdit(id)},orderId);
  await frame.waitForFunction(()=>document.querySelector('.medicine-delivery-line')?.textContent.includes('42, Test Road, Hyderabad, 500016'));
  await page.reload({waitUntil:'networkidle2'});
  frame=await page.waitForFrame(f=>f.url().includes('order-track=1'));
  await frame.waitForFunction(()=>document.querySelector('.medicine-delivery-line')?.textContent.includes('42, Test Road, Hyderabad, 500016'));
  console.log(`Cart badge, strip, cart navigation, and saved address passed at ${width}px`);
  await page.close();
 }
}finally{await browser.close()}
