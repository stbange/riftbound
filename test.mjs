import { chromium } from "playwright";
import assert from "node:assert/strict";
let browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
let page = await browser.newPage({
  viewport: { width: 1366, height: 840 },
  permissions: ["geolocation"],
  geolocation: { latitude: 52.47, longitude: 16.88 },
});
page.on("pageerror", console.error);
page.setDefaultTimeout(4000);
await page.goto("http://localhost:3000");
await page.waitForTimeout(1400);
await page.screenshot({ path: "scratch/desktop.png" });
await page.setViewportSize({ width: 390, height: 844 });
await page.reload();
await page.waitForTimeout(750);
await page.screenshot({ path: "scratch/mobile.png" });
const click = (a) =>
  page
    .locator('[data-a="' + a + '"]')
    .first()
    .click();
const saved = () =>
  page.evaluate(() => JSON.parse(localStorage["rift-demo-1"]));
await page.locator(".wolf").first().click();
await click("engage");
await page.screenshot({ path: "scratch/fight.png" });
for (let i = 0; i < 42 && (await page.locator(".enemy").count()); i++) {
  let attack = page.locator(".card:is(.c0,.c2):enabled");
  if (await attack.count()) await attack.first().click();
  else await click("end");
}
await click("skip");
assert.equal((await saved()).wins, 1);
await page.locator(".chest").first().click();
await click("engage");
await page.locator(".card").first().click();
await click("deck");
await click("add-6");
await click("save");
await page.reload();
await page.waitForSelector("nav button");
assert.equal((await saved()).deck.length, 13);
assert.equal((await saved()).opened, 1);
await page.mouse.click(271, 306);
await page.waitForSelector("dialog[open]");
await click("close");
await click("mode");
await click("street");
await page.waitForTimeout(3000);
console.log("Tiles:", await page.locator(".leaflet-tile-loaded").count());
await page.screenshot({ path: "scratch/street.png" });
await click("mode");
await click("gps");
await page.waitForSelector(".player");
await page.waitForTimeout(1000);
await page.screenshot({ path: "scratch/gps.png" });
assert.ok((await page.locator(".pin").count()) > 10);
await page.context().setGeolocation({ latitude: 40.71, longitude: -74 });
await page.waitForSelector("text=Open world");
await page.context().clearPermissions();
await page.context().grantPermissions([]);
await page.reload();
await click("mode");
await click("gps");
await page.waitForSelector("text=GPS unavailable");
await click("sim");
await page.getByLabel("Settings").click();
await click("dev");
await click("unlock");
assert.equal(new Set((await saved()).bag).size, 30);
console.log("Pass");
await browser.close();
