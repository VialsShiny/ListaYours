import { expect, test, type Page } from "@playwright/test";
import { mockApi, ownerData, settle, signInAs } from "./fixtures";

const FIRST = "Machine à espresso De'Longhi Dedica";
const SECOND = "Casque Sony WH-1000XM5 argent";

type Scrape = { price: string | null; old_price: string | null; currency: string | null };

/**
 * Owner dashboard whose scraper answers HTTPX then Playwright with the given prices. Returns the
 * strategies asked and the PATCH bodies sent; the dashboard reflects every PATCH it receives.
 */
async function openDashboard(page: Page, httpx: Scrape, playwright: Scrape) {
  const strategies: string[] = [];
  const patches: Array<{ url: string; body: unknown }> = [];
  const data = ownerData();
  Object.assign(data.gifts[1], { purchase_url: null });
  await mockApi(page, "owner");
  await signInAs(page, "owner");
  await page.route("**/api/owner/wishlist", (route) => route.fulfill({ json: data }));
  await page.route("**/api/scrape", async (route) => {
    const { strategy, url } = route.request().postDataJSON();
    strategies.push(strategy);
    const scrape = strategy === "HTTPX" ? httpx : playwright;
    await route.fulfill({
      json: {
        success: true,
        data: { product_url: url, canonical_url: url, title: "Autre titre", images: [], ...scrape },
        error: null,
        strategy_used: strategy,
        debug: false,
      },
    });
  });
  await page.route("**/api/owner/gifts/*", async (route) => {
    const body = route.request().postDataJSON();
    patches.push({ url: new URL(route.request().url()).pathname, body });
    const id = Number(route.request().url().split("/").pop());
    const index = data.gifts.findIndex((gift) => gift.id === id);
    data.gifts[index] = { ...data.gifts[index], ...body };
    await route.fulfill({ json: data.gifts[index] });
  });
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/tableau-de-bord");
  await settle(page);
  return { strategies, patches };
}

const openRowMenu = (page: Page, name: string) =>
  page.getByRole("button", { name: `Actions pour ${name}` }).click();

test("refreshing a price PATCHes price, old price and currency only", async ({ page }) => {
  const sent = await openDashboard(
    page,
    { price: null, old_price: null, currency: null },
    { price: "39,90", old_price: "49.90", currency: "EUR" },
  );
  await openRowMenu(page, FIRST);
  await page.getByRole("menuitem", { name: "Actualiser le prix" }).click();
  await expect(page.getByText("Prix mis à jour : 39,90 €")).toBeVisible();
  expect(sent.strategies).toEqual(["HTTPX", "PLAYWRIGHT"]);
  expect(sent.patches).toEqual([
    { url: "/api/owner/gifts/1", body: { price: "39.90", old_price: "49.90", currency: "EUR" } },
  ]);
  await expect(page.locator("#cadeaux li.list-row").first()).toContainText("39,90 €");
});

test("a shop without a price keeps the old one and offers a retry", async ({ page }) => {
  const none = { price: null, old_price: null, currency: null };
  const sent = await openDashboard(page, none, none);
  await openRowMenu(page, FIRST);
  await page.getByRole("menuitem", { name: "Actualiser le prix" }).click();
  await expect(page.getByText("La boutique n'affiche pas de prix.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Réessayer" })).toBeVisible();
  expect(sent.patches).toEqual([]);
  await expect(page.locator("#cadeaux li.list-row").first()).toContainText("49,90 €");
});

test("a gift without a shop link has no refresh action", async ({ page }) => {
  await openDashboard(
    page,
    { price: "1", old_price: null, currency: null },
    { price: "1", old_price: null, currency: null },
  );
  await openRowMenu(page, SECOND);
  await expect(page.getByRole("menuitem", { name: "Modifier" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Actualiser le prix" })).toHaveCount(0);
});

test("the form button fills the price fields without saving", async ({ page }) => {
  const sent = await openDashboard(
    page,
    { price: "12.50", old_price: null, currency: "usd" },
    { price: null, old_price: null, currency: null },
  );
  await openRowMenu(page, FIRST);
  await page.getByRole("menuitem", { name: "Modifier" }).click();
  const drawer = page.getByRole("dialog");
  await drawer.getByRole("button", { name: "Actualiser le prix" }).click();
  await expect(drawer.locator("#gift-price")).toHaveValue("12.50");
  await expect(drawer.locator("#gift-currency")).toHaveValue("USD");
  await expect(drawer.locator("#gift-name")).toHaveValue(FIRST);
  expect(sent.strategies).toEqual(["HTTPX"]);
  expect(sent.patches).toEqual([]);
});
