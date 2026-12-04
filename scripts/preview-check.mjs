import { chromium } from "playwright";
import fs from "node:fs/promises";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
await page.goto("http://127.0.0.1:4179");
await page.evaluate(() => document.fonts.ready);
await page.locator("#modal-content .primary").click();
await page.waitForTimeout(600);
await page.screenshot({ path: "reports/desktop-zh.png" });
await page.locator("#language").click();
await page.screenshot({ path: "reports/desktop-en.png" });
const mobile = await browser.newPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
});
mobile.on("pageerror", (e) => errors.push(e.message));
await mobile.goto("http://127.0.0.1:4179");
await mobile.evaluate(() => document.fonts.ready);
await mobile.locator("#modal-content .primary").click();
await mobile.screenshot({ path: "reports/mobile-zh.png" });
await mobile.locator("#language").click();
await mobile.screenshot({ path: "reports/mobile-en.png" });
console.log(
  JSON.stringify(
    {
      errors,
      desktop: await page.locator("#map").getAttribute("data-position"),
      mobileOverflow: await mobile.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
    },
    null,
    2,
  ),
);
await browser.close();
if (errors.length) process.exitCode = 1;
