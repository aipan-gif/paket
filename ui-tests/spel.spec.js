import { test, expect } from "playwright/test";

test("öppna paket, vänd korten och spara", async ({ page }) => {
  await page.goto("/");
  await page.locator("#open").click();
  await expect(page.locator(".back")).toHaveCount(3);
  await expect(page.locator("#open")).toBeDisabled();
  await expect(page.locator("#pockets .missing")).toHaveCount(4);
  for (let i = 0; i < 3; i++) await page.locator(".back").first().click();
  await expect(page.locator("#table .card")).toHaveCount(3);
  await expect(page.locator("#pockets .missing")).not.toHaveCount(4);
  await page.reload();
  await expect(page.locator("#coins")).toHaveText("200");
});

test("gåvan ger mynt en gång", async ({ page }) => {
  await page.goto("/");
  await page.locator("#gift").click();
  await expect(page.locator("#coins")).toHaveText("500");
  await expect(page.locator("#gift")).toBeDisabled();
});

test("kistan, försäljning och byte", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("paketoppnaren-1", JSON.stringify(
    { coins: 0, owned: { babajaga: 10 }, chestAt: Date.now() - 600000, giftDay: "", opened: 0 })));
  await page.goto("/");
  await page.locator("#chest").click();
  await expect(page.locator("#coins")).toHaveText("20");
  await page.locator("#to-binder").click();
  await page.locator("#pockets .missing.ovanlig").click();
  await page.getByRole("button", { name: "Byt 8 dubbletter" }).click();
  await expect(page.locator("#binder-title")).toContainText("2 av 4");
  await page.locator("#binder-view .to-home").click();
  await page.locator("#sell").click();
  await expect(page.locator("#coins")).toHaveText("30");
});

test("fickan visar kortet stort", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("paketoppnaren-1", JSON.stringify(
    { coins: 0, owned: { zmej: 1 }, chestAt: Date.now(), giftDay: "", opened: 0 })));
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await expect(page.locator("#binder-view")).toBeHidden();
  await page.locator("#to-binder").click();
  await expect(page.locator("#home-view")).toBeHidden();
  await expect(page.locator("#pockets > *")).toHaveCount(9);
  await expect(page.locator("#next")).toBeDisabled();
  const color = locator => locator.evaluate(node => getComputedStyle(node).borderTopColor);
  expect(await color(page.locator("#pockets .sallsynt"))).not.toBe(await color(page.locator("#pockets .vanlig")));
  await page.getByRole("button", { name: /Zmej/ }).click();
  await expect(page.locator("#detail")).toContainText("Dobrynja");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("testknappen ger mynt gång på gång", async ({ page }) => {
  await page.goto("/");
  for (let i = 0; i < 3; i++) await page.locator("#test-coins").click();
  await expect(page.locator("#coins")).toHaveText("3300");
});

test("köp toploaders, sätt i ett kort och ta ur det", async ({ page }) => {
  await page.addInitScript(() => localStorage.getItem("paketoppnaren-1") || localStorage.setItem("paketoppnaren-1", JSON.stringify(
    { coins: 2250, owned: { zmej: 1 }, chestAt: Date.now(), giftDay: "", opened: 0 })));
  await page.goto("/");
  await expect(page.locator("#buy-one")).toBeHidden();
  await page.locator("#to-shop").click();
  await expect(page.locator("#home-view")).toBeHidden();
  await page.locator("#buy-bundle").click();
  await page.locator("#buy-one").click();
  await expect(page.locator("#stock")).toHaveText("Lediga: 11");
  await expect(page.locator("#coins")).toHaveText("0");
  await page.locator("#shop-view .to-home").click();
  await page.locator("#to-binder").click();
  await page.getByRole("button", { name: /Zmej/ }).click();
  await page.getByRole("button", { name: "Sätt i toploader (11 lediga)" }).click();
  await expect(page.locator("#pockets .sleeve")).toHaveCount(1);
  await page.reload();
  await page.locator("#to-binder").click();
  await page.locator("#pockets .sleeve").click();
  await page.getByRole("button", { name: "Ta ur toploadern" }).click();
  await expect(page.locator("#pockets .sleeve")).toHaveCount(0);
});
