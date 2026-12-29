import { test, expect } from "playwright/test";

// Fast slump, så att inget test råkar få tryckfel.
test.beforeEach(({ page }) => page.addInitScript(() => { Math.random = () => 0.5; }));

test("öppna paket, vänd korten och spara", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".pack:visible")).toHaveCount(5);
  await page.locator("#test-coins").click();
  await page.locator(".pack-garden").click();
  await expect(page.locator(".back")).toHaveCount(3);
  await expect(page.locator(".pack-garden")).toBeDisabled();
  await expect(page.locator("#pockets .missing")).toHaveCount(2);
  for (let i = 0; i < 3; i++) await page.locator(".back").first().click();
  await expect(page.locator("#table .card")).toHaveCount(3);
  await expect(page.locator("#table .value").first()).toHaveText("Värde: 10 mynt");
  await expect(page.locator("#pockets .missing")).not.toHaveCount(2);
  await page.reload();
  await expect(page.locator("#coins")).toHaveText("1250");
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
  await page.getByRole("button", { name: "Sagoriket" }).click();
  await page.locator("#pockets .missing.ovanlig").click();
  await page.getByRole("button", { name: "Byt 8 dubbletter" }).click();
  await expect(page.locator("#binder-title")).toContainText("2 av 4");
  await page.locator("#binder-view .to-home").click();
  await page.locator("#sell").click();
  await expect(page.locator("#coins")).toHaveText("70");
});

test("fickan visar kortet stort", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("paketoppnaren-1", JSON.stringify(
    { coins: 0, owned: { zmej: 1 }, chestAt: Date.now(), giftDay: "", opened: 0 })));
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await expect(page.locator("#binder-view")).toBeHidden();
  await page.locator("#to-binder").click();
  await page.getByRole("button", { name: "Sagoriket" }).click();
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
  await page.getByRole("button", { name: "Sagoriket" }).click();
  await page.getByRole("button", { name: /Zmej/ }).click();
  await page.getByRole("button", { name: "Sätt i toploader (11 lediga)" }).click();
  await expect(page.locator("#pockets .sleeve")).toHaveCount(1);
  await page.reload();
  await page.locator("#to-binder").click();
  await page.getByRole("button", { name: "Sagoriket" }).click();
  await page.locator("#pockets .sleeve").click();
  await page.getByRole("button", { name: "Ta ur toploadern" }).click();
  await expect(page.locator("#pockets .sleeve")).toHaveCount(0);
});

test("tryckfel hamnar på egen flik och kan inte säljas", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0; });
  await page.goto("/");
  await page.locator(".pack-garden").click();
  for (let i = 0; i < 3; i++) await page.locator(".back").first().click();
  await expect(page.locator("#table .value").first()).toContainText("Kan inte säljas");
  await expect(page.locator("#sell")).toBeDisabled();
  await page.locator("#to-binder").click();
  await page.getByRole("button", { name: "Tryckfel", exact: true }).click();
  await expect(page.locator("#binder-title")).toHaveText("Tryckfel: 1 hittade");
  await expect(page.locator("#pockets .mis-spegelvand")).toHaveCount(1);
});

test("gudapaketet visas först när det sista kortet har vänts", async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.999; // ger Kosjtjej
    const ids = ["domovoj", "bannik", "lesjij", "rusalka", "vodjanoj", "poludnitsa", "babajaga", "eldfageln", "zmej"];
    localStorage.setItem("paketoppnaren-1", JSON.stringify(
      { coins: 1000, owned: Object.fromEntries(ids.map(id => [id, 1])), chestAt: Date.now(), giftDay: "", opened: 0 }));
  });
  await page.goto("/");
  await expect(page.locator(".pack-gudarna")).toBeHidden();
  await page.locator(".pack-sagoriket").click();
  await expect(page.locator(".pack-gudarna")).toBeHidden();
  for (let i = 0; i < 3; i++) await page.locator(".back").first().click();
  await expect(page.locator(".pack-gudarna")).toBeVisible();
  await page.locator("#to-binder").click();
  await expect(page.getByRole("button", { name: "Gudarna" })).toBeVisible();
});
