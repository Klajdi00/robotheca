// Screenshots of the proposal mockups at 1440 px and 390 px (scale 2),
// then one sheet per option with both side by side.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";


const DIR = process.argv[2];
const PNG = path.join(DIR, "png");
fs.mkdirSync(PNG, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const pages = fs.readdirSync(DIR).filter((f) => f.endsWith(".html"));
  const report = [];
  for (const file of pages) {
    const id = file.replace(/\.html$/, "");
    const url = "file://" + path.join(DIR, file);
    for (const [name, width, height] of [["desktop", 1440, 900], ["phone", 390, 844]]) {
      const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
      const font = await page.evaluate(() => document.fonts.check("800 16px Archivo"));
      report.push(`${id} ${name}: scrollWidth ${scroll}${scroll > width ? " (SIDEWAYS SCROLL)" : ""}, font ${font}`);
      await page.screenshot({ path: path.join(PNG, `${id}-${name}.png`), fullPage: true });
      await ctx.close();
    }
    // The sheet: desktop at 1060 px wide beside the phone at 340 px.
    const ctx = await browser.newContext({ viewport: { width: 1480, height: 600 }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    const title = fs.readFileSync(path.join(DIR, file), "utf8").match(/<title>(.*?)<\/title>/)[1];
    const sheet = path.join(PNG, `sheet-${id}.html`);
    fs.writeFileSync(sheet, `<html><body style="margin:0;background:#E4E2DB;font-family:sans-serif">
<p style="margin:0;padding:16px 24px 0;font:700 22px sans-serif">${title}</p>
<div style="display:flex;gap:28px;align-items:flex-start;padding:16px 24px 24px">
<figure style="margin:0;width:1060px"><figcaption style="font:600 14px sans-serif;margin-bottom:6px">Desktop (1440 px)</figcaption><img style="width:1060px;display:block;border:1px solid #8F8C84" src="file://${path.join(PNG, `${id}-desktop.png`)}"></figure>
<figure style="margin:0;width:340px"><figcaption style="font:600 14px sans-serif;margin-bottom:6px">Phone (390 px)</figcaption><img style="width:340px;display:block;border:1px solid #8F8C84" src="file://${path.join(PNG, `${id}-phone.png`)}"></figure>
</div></body></html>`);
    await page.goto("file://" + sheet);
    await page.screenshot({ path: path.join(PNG, `${id}-sheet.png`), fullPage: true });
    await ctx.close();
  }
  await browser.close();
  console.log(report.join("\n"));
})();
