import { test, expect } from "playwright/test";

test("öppna paket, vänd korten och spara", async ({ page }) => {
  await page.goto("/");
  await page.locator("#open").click();
  await expect(page.locator(".back")).toHaveCount(3);
  await expect(page.locator("#open")).toBeDisabled();
  await expect(page.locator("#album .missing")).toHaveCount(4);
  for (let i = 0; i < 3; i++) await page.locator(".back").first().click();
  await expect(page.locator("#table .card")).toHaveCount(3);
  await expect(page.locator("#album .missing")).not.toHaveCount(4);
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
  await page.getByRole("button", { name: "Byt 8 dubbletter" }).click();
  await expect(page.locator("#album-title")).toContainText("2 av 4");
  await page.locator("#sell").click();
  await expect(page.locator("#coins")).toHaveText("30");
});
