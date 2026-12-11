import puppeteer from "puppeteer-core";

const [, , url, selector, out, width = "1440", height = "1000"] = process.argv;
const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new",
  args: ["--hide-scrollbars"],
});
const page = await browser.newPage();
await page.setViewport({ width: +width, height: +height });
await page.goto(url, { waitUntil: "networkidle0" });
await page.evaluate((sel) => {
  document.querySelector(sel)?.scrollIntoView({ behavior: "instant", block: "start" });
  window.scrollBy(0, -40);
}, selector);
await new Promise((r) => setTimeout(r, 1800)); // let Reveal animations finish
await page.screenshot({ path: out });
await browser.close();
console.log("saved", out);
