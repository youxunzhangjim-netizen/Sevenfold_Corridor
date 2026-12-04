import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage();
p.on("console", (m) => console.log(m.type(), m.text()));
p.on("pageerror", (e) => console.log("PAGEERROR", e.message));
await p.goto("http://127.0.0.1:4179");
console.log((await p.locator("body").innerText()).slice(0, 2000));
await p.screenshot({ path: "reports/debug.png" });
await b.close();
