import { test, expect } from "playwright/test";

const openAll = async page => {
  await page.locator("#series-sagor .open").click();
  for (let i = 0; i < 3; i++) await page.locator("#reveal-next").click();
};

test("köp, öppna steg för steg, pris under kortet och sparning", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#series > article")).toHaveCount(6);
  await expect(page.locator("#balance")).toHaveText("120,00 kr");
  await page.locator("#series-sagor .buy").click();
  await page.reload();
  await openAll(page);
  await expect(page.locator("#table .price")).toHaveCount(3);
  await expect(page.locator("#table .price").first()).toContainText("kr");
  await expect(page.locator("#balance")).toHaveText("0,00 kr");
});

test("mynt, ritual och robotar fungerar efter omladdning", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    const { newGame, serialize } = await import("/src/engine/state.js");
    const { addInstance } = await import("/src/engine/album.js");
    const { createInstance } = await import("/src/engine/pack.js");
    const { baseCards } = await import("/src/content/library.js");
    const s = newGame(Date.now());
    s.balanceOre = 1000000;
    for (const card of baseCards.filter(c => c.seriesId === "sagor"))
      for (let i = 0; i < 2; i++)
        addInstance(s, createInstance(s, card, { finish: "standard", misprint: null }));
    localStorage.setItem("slaviska-sagner-1", serialize(s));
  });
  await page.reload();
  await page.getByRole("button", { name: "Sälj", exact: true }).click();
  await page.locator(".feed").first().click();
  await page.locator(".feed").first().click();
  await expect(page.locator("#combo")).toContainText("Kombo 2");
  await page.locator("#cash-out").click();
  await expect(page.locator("#message")).toContainText("Sålt 2 kort");
  await page.locator("#nav-ritual").click();
  await page.locator(".ritual").click();
  await page.locator("#reveal-next").click();
  await expect(page.locator("#table")).toContainText("Gudakort");
  await page.getByRole("button", { name: "Robotar" }).click();
  await page.locator("#upgrade").click();
  await page.locator("#autoOpen").click();
  await page.reload();
  await page.getByRole("button", { name: "Robotar" }).click();
  await expect(page.locator("#autoOpen")).toContainText("på");
});

test("albumets flikar, gömd ritual och smal skärm", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await expect(page.locator("#nav-ritual")).toBeHidden();
  await page.getByRole("button", { name: "Albumet" }).click();
  await expect(page.locator("#tabs button")).toHaveCount(3);
  await expect(page.locator("#album-title")).toHaveText("Grundkort: 0/12");
  await page.getByRole("button", { name: "Tryckfel" }).click();
  await expect(page.locator("#album-title")).toHaveText("Tryckfel: 0");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("börja om kräver bekräftelse", async ({ page }) => {
  await page.goto("/");
  await page.locator("#test-money").click();
  await page.locator("#reset").click();
  await page.locator("#reset-confirm").click();
  await expect(page.locator("#balance")).toHaveText("120,00 kr");
});

test("bilden visas när den finns, annars bara text", async ({ page }) => {
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64"
  );
  await page.route("**/assets/cards/*.webp", route => route.fulfill({ status: 404 }));
  await page.route("**/assets/cards/sagor-7.webp", route =>
    route.fulfill({ body: png, contentType: "image/png" })
  );
  await page.goto("/");
  await page.evaluate(async () => {
    const { newGame, serialize } = await import("/src/engine/state.js");
    const { addInstance } = await import("/src/engine/album.js");
    const { createInstance } = await import("/src/engine/pack.js");
    const { cardById } = await import("/src/content/library.js");
    const s = newGame(Date.now());
    for (const id of ["sagor-1", "sagor-7"])
      addInstance(s, createInstance(s, cardById(id), { finish: "standard", misprint: null }));
    localStorage.setItem("slaviska-sagner-1", serialize(s));
  });
  await page.reload();
  await page.getByRole("button", { name: "Albumet" }).click();
  await page.locator("#series-pick").selectOption("sagor");
  await expect(page.locator("#pockets .card h3").first()).toHaveText("Eldfågeln");
  await expect(page.locator("#pockets img")).toHaveCount(1);
});

test("verkstaden: skapa set med ritad bild, köp paket, dela och ta bort", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await page.getByRole("button", { name: "Verkstaden" }).click();
  await page.locator("#new-set").click();
  await page.locator("#set-name").fill("Husets väsen");
  for (let i = 1; i <= 6; i++) await page.getByLabel(`Namn på kort ${i}`).fill(`Väsen ${i}`);
  await page.locator(".picture").first().click();
  const red = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==",
    "base64"
  );
  await page.locator("#image-file").setInputFiles({ name: "rod.png", mimeType: "image/png", buffer: red });
  await expect
    .poll(() => page.locator("canvas").evaluate(c => c.getContext("2d").getImageData(5, 5, 1, 1).data[1]))
    .toBeLessThan(100);
  await page.getByRole("button", { name: "Pensel" }).click();
  await page.locator("#use-image").click();
  await expect(page.locator(".thumb")).toHaveCount(1);
  await page.locator("#save-set").click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.reload();
  await page.getByRole("button", { name: "Verkstaden" }).click();
  await page.getByRole("button", { name: "Dela" }).click();
  await expect(page.locator("#export-code")).toHaveValue(/Husets väsen/);
  await page.getByRole("button", { name: "Butiken" }).click();
  await expect(page.locator("#series > article")).toHaveCount(7);
  const own = page.locator("#series > article").last();
  await own.locator(".buy").click();
  await own.locator(".open").click();
  await page.locator("#reveal-next").click();
  await expect(page.locator("#table .card")).toHaveCount(1);
  await page.getByRole("button", { name: "Verkstaden" }).click();
  await page.getByRole("button", { name: "Ta bort", exact: true }).click();
  await page.locator(".confirm").click();
  await page.getByRole("button", { name: "Butiken" }).click();
  await expect(page.locator("#series > article")).toHaveCount(6);
});

test("spelaren varnas när det inte går att spara", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#save-warning")).toBeHidden();
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error("full");
    };
  });
  await page.locator("#test-money").click();
  await expect(page.locator("#save-warning")).toBeVisible();
});

test("roboten säger till när köpen pausar", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    const { config } = await import("/src/config.js");
    const { newGame, serialize } = await import("/src/engine/state.js");
    const { addInstance } = await import("/src/engine/album.js");
    const { createInstance } = await import("/src/engine/pack.js");
    const { baseCards } = await import("/src/content/library.js");
    const s = newGame(Date.now());
    s.bots.level = 3;
    s.bots.autoBuyEnabled = true;
    for (let i = 0; i <= config.bots.maxSpares; i++)
      addInstance(s, createInstance(s, baseCards[0], { finish: "standard", misprint: null }));
    localStorage.setItem("slaviska-sagner-1", serialize(s));
  });
  await page.reload();
  await page.getByRole("button", { name: "Robotar" }).click();
  await expect(page.locator("#bot-paused")).toContainText("Köpen pausar");
  await page.locator("#autoBuy").click();
  await expect(page.locator("#bot-paused")).toBeHidden();
  await page.locator("#autoBuy").click();
  await page.screenshot({ path: "test-results/robot.png" });
});

test("stående kortbilder visas hela", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    const { newGame, serialize } = await import("/src/engine/state.js");
    const { addInstance } = await import("/src/engine/album.js");
    const { createInstance } = await import("/src/engine/pack.js");
    const { cardById } = await import("/src/content/library.js");
    const s = newGame(Date.now());
    addInstance(s, createInstance(s, cardById("bogatyrer-1"), { finish: "standard", misprint: null }));
    localStorage.setItem("slaviska-sagner-1", serialize(s));
  });
  await page.reload();
  await page.getByRole("button", { name: "Albumet" }).click();
  const art = page.locator("#pockets .art").first();
  await expect.poll(() => art.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  const { width, height } = await art.boundingBox();
  expect(width / height).toBeCloseTo(3 / 4, 1);
});

test("paketen står i en kolumn till vänster, billigast överst", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await page.goto("/");
  await page.evaluate(() => {
    const cards = Array.from({ length: 6 }, (_, i) => ({
      id: `egen-b-${i}`,
      name: `K${i}`,
      rarity: "common"
    }));
    const set = { id: "egen-b", name: "Billigt", cards, nextCard: 7, priceOre: 1 };
    localStorage.setItem("slaviska-sagner-set", JSON.stringify([set]));
  });
  await page.reload();
  const packs = page.locator("#series article");
  await expect(packs.first()).toContainText("Billigt");
  const [first, second] = [await packs.nth(0).boundingBox(), await packs.nth(1).boundingBox()];
  expect(second.x).toBe(first.x);
  expect(second.y).toBeGreaterThan(first.y);
  expect((await page.locator(".content").boundingBox()).x).toBeGreaterThan(first.x + first.width);
  await expect(page.locator("#toploaders")).toBeHidden();
  await page.getByRole("button", { name: "Albumet" }).click();
  await expect(page.locator("#series")).toBeHidden();
});

test("toploaders köps i albumet", async ({ page }) => {
  await page.goto("/");
  await page.locator("#test-money").click();
  await page.getByRole("button", { name: "Albumet" }).click();
  await page.locator("#buy-one").click();
  await expect(page.locator("#toploaders h3")).toHaveText("Toploaders: 1 lediga");
});
