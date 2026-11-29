import { expect, test, type Locator, type Page } from "@playwright/test";
import { mockApi, settle, signInAs } from "./fixtures";
import { auditLayout } from "./layout-audit";

const FIRST = "Maison et cuisine";

async function openDashboard(page: Page, width: number, scheme: "light" | "dark" = "light") {
  await page.emulateMedia({ colorScheme: scheme });
  await mockApi(page, "owner");
  await signInAs(page, "owner");
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/tableau-de-bord");
  await settle(page);
}

async function swipeLeft(page: Page, surface: Locator) {
  await surface.scrollIntoViewIfNeeded();
  const box = await surface.boundingBox();
  if (!box) throw new Error("surface not visible");
  const y = box.y + box.height / 2;
  const x = box.x + box.width * 0.4;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let step = 1; step <= 6; step += 1) await page.mouse.move(x - step * 25, y);
  await page.mouse.up();
}

for (const width of [300, 375]) {
  test(`category rows are compact and readable at ${width}px`, async ({ page }) => {
    await openDashboard(page, width);
    const rows = page.locator("#categories li.list-row");
    await expect(rows).toHaveCount(3);
    for (const row of await rows.all()) {
      expect((await row.boundingBox())?.height).toBeLessThanOrEqual(60);
    }
    const name = rows.first().locator("p").first();
    await expect(name).toHaveText(FIRST);
    await expect(name).toHaveCSS("text-overflow", "ellipsis");
    expect(await name.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await expect(rows.first().locator("p").nth(1)).toHaveText("#01 · 3 cadeaux");
    await page.screenshot({ path: `e2e/screenshots/tableau-lignes-${width}.png`, fullPage: true });
    const failures = await page.evaluate(auditLayout, {
      minBody: 16,
      minSecondary: 12,
      minTarget: 44,
    });
    expect(failures.map((f) => `${f.rule} — ${f.target} — ${f.detail}`).join("\n")).toBe("");
  });

  test(`gift rows are compact at ${width}px`, async ({ page }) => {
    await openDashboard(page, width);
    const rows = page.locator("#cadeaux li.list-row");
    await expect(rows).toHaveCount(6);
    for (const row of await rows.all()) {
      expect((await row.boundingBox())?.height).toBeLessThanOrEqual(60);
    }
    const thumb = rows.first().locator(".thumb");
    expect((await thumb.boundingBox())?.width).toBe(40);
    await expect(rows.nth(1).locator("p").first()).toHaveCSS("text-overflow", "ellipsis");
    await expect(rows.nth(1).locator("p").nth(1)).toContainText("Électroménager");
    await expect(rows.first().getByRole("switch")).toBeVisible();
  });
}

test("the menu renames a category with a full-width field at 300px", async ({ page }) => {
  await openDashboard(page, 300);
  await page.getByRole("button", { name: `Actions pour ${FIRST}` }).click();
  await page.getByRole("menuitem", { name: "Renommer" }).click();
  const field = page.getByRole("textbox", { name: "Nouveau nom de la catégorie" });
  await expect(field).toBeVisible();
  await expect(field).toHaveValue(FIRST);
  const box = await field.boundingBox();
  const row = await page.locator("#categories li.list-row").first().boundingBox();
  expect(box && row && box.width).toBeGreaterThan(row!.width * 0.6);
  expect(await field.evaluate((el: HTMLInputElement) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await field.fill("Cuisine");
  const request = page.waitForRequest(
    (req) => req.method() === "PATCH" && req.url().includes("/api/owner/categories/1"),
  );
  await page.getByRole("button", { name: "Valider le nom" }).click();
  expect((await request).postDataJSON()).toEqual({ name: "Cuisine" });
});

test("swiping a row left reveals its actions at 300px", async ({ page }) => {
  await openDashboard(page, 300);
  const row = page.locator("#cadeaux li.list-row").first();
  await swipeLeft(page, row.locator(".swipe-surface"));
  await expect(row.getByRole("button", { name: "Modifier" })).toBeVisible();
  await expect(row.getByRole("button", { name: "Supprimer" })).toBeVisible();
  await row.getByRole("button", { name: "Supprimer" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("button", { name: "Supprimer" }).last().click();
  await expect(page.getByText("supprimé.")).toBeVisible();
  await expect(page.locator("#cadeaux li.list-row")).toHaveCount(5);
  await page.getByRole("button", { name: "Annuler" }).click();
  await expect(page.locator("#cadeaux li.list-row")).toHaveCount(6);
});

test("the handle still reorders by keyboard at 300px", async ({ page }) => {
  await openDashboard(page, 300);
  const handle = page.getByRole("button", { name: `Réordonner ${FIRST}` });
  await handle.focus();
  const request = page.waitForRequest(
    (req) => req.method() === "PUT" && req.url().includes("/api/owner/categories/reorder"),
  );
  await page.keyboard.press("Space");
  await expect(handle).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#categories li.list-row").first()).toHaveCSS("transform", /matrix/);
  await page.keyboard.press("Space");
  expect((await request).postDataJSON()).toEqual({ ids: [2, 1, 3] });
});

test("dashboard rows in dark at 300px", async ({ page }) => {
  await openDashboard(page, 300, "dark");
  await page.screenshot({ path: "e2e/screenshots/tableau-lignes-300-sombre.png", fullPage: true });
  const failures = await page.evaluate(auditLayout, {
    minBody: 16,
    minSecondary: 12,
    minTarget: 44,
  });
  expect(failures.map((f) => `${f.rule} — ${f.target} — ${f.detail}`).join("\n")).toBe("");
});
