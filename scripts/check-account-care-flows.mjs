import puppeteer from "puppeteer-core";

const base = process.argv[2] || "http://127.0.0.1:3000";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
try {
  for (const width of [1440, 390]) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.setViewport({ width, height: 900 });
    await page.goto(`${base}/find-doctors/`, { waitUntil: "networkidle2" });
    let frame = await (await page.waitForSelector("iframe")).contentFrame();
    await frame.goto(`${base}/care-flows/my-appointments.html`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => location.pathname === "/account/appointments/");
    await page.waitForSelector(".acc-nav-link[aria-current='page'][href='/account/appointments']");
    frame = await (await page.waitForSelector("iframe")).contentFrame();
    await frame.waitForSelector(".appointments-workspace");
    await frame.waitForFunction(() => document.documentElement.dataset.siteAccount === "true");
    const dashboard = await frame.evaluate(() => ({
      rail: [...document.querySelectorAll(".health-rail")].some(e => getComputedStyle(e).display !== "none"),
      overflow: document.documentElement.scrollWidth > innerWidth,
    }));
    if (dashboard.rail || dashboard.overflow) throw new Error(JSON.stringify(dashboard));
    await frame.click(".dashboard-book-button");
    await page.waitForFunction(() => location.pathname === "/find-doctors/" && location.search.includes("step="));
    frame = await (await page.waitForSelector("iframe")).contentFrame();
    await frame.waitForFunction(() => /\/(find-doctors|all-specialties)\.html$/.test(location.pathname));
    await page.goto(`${base}/epharmacy/`, { waitUntil: "networkidle2" });
    frame = await (await page.waitForSelector("iframe")).contentFrame();
    await frame.waitForFunction(() => typeof goToOrders === "function");
    await frame.evaluate(() => goToOrders());
    await page.waitForFunction(() => location.pathname === "/account/orders/medicines/");
    await page.waitForSelector(".acc-nav-link[aria-current='page'][href='/account/orders']");
    frame = await page.waitForFrame(f => f.url().includes("epaharmacy.html?site-account=1"));
    await frame.waitForFunction(() => document.body.dataset.page === "orders", { timeout: 10000, polling: 100 }).catch(async error => {
      console.log({ parent: page.url(), frames: await Promise.all(page.frames().map(f => f.evaluate(() => ({ url: location.href, page: document.body?.dataset.page, error: document.getElementById("medGrid")?.textContent.slice(0, 250) })).catch(() => null))), errors });
      throw error;
    });
    const orders = await frame.evaluate(() => ({ count: document.querySelectorAll("#ordersContent .ord-card").length, overflow: document.documentElement.scrollWidth > innerWidth }));
    if (!orders.count || orders.overflow) throw new Error(JSON.stringify(orders));
    await frame.evaluate(() => goToShop());
    await page.waitForFunction(() => location.pathname === "/epharmacy/");
    await page.goto(`${base}/account/orders/`, { waitUntil: "networkidle2" });
    await page.waitForSelector(".ord-filters");
    const outer = await page.evaluate(() => ({ navs: document.querySelectorAll(".acc-nav").length, overflow: document.documentElement.scrollWidth > innerWidth, appointments: !!document.querySelector("a[href='/account/appointments']") }));
    if (outer.navs !== 1 || outer.overflow || !outer.appointments || errors.length) throw new Error(JSON.stringify({ outer, errors }));
    console.log(JSON.stringify({ width, appointments: "shared sidebar", medicineOrders: orders.count, tests: "preserved", returnNavigation: "passed", errors }));
    await context.close();
  }
} finally { await browser.close(); }
