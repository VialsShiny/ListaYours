import { expect, test, type Locator, type Page } from "@playwright/test";
import { mockApi, settle, signInAs, type Role } from "./fixtures";
import { auditLayout } from "./layout-audit";

const OPTIONS = { minBody: 16, minSecondary: 12, minTarget: 44 };

type Screen = { path: string; role: Role; english: (page: Page) => Locator };

const heading = (name: string) => (page: Page) => page.getByRole("heading", { name }).first();

const SCREENS: Screen[] = [
  { path: "/", role: "anonymous", english: heading("You look") },
  {
    path: "/l/noel?vue=grille",
    role: "visitor",
    english: (page) => page.getByRole("button", { name: "Reserve" }).first(),
  },
  { path: "/tableau-de-bord", role: "owner", english: heading("Dashboard") },
  { path: "/mentions-legales", role: "anonymous", english: heading("Legal notice") },
  { path: "/politique-de-confidentialite", role: "anonymous", english: heading("Privacy") },
];

async function open(page: Page, screen: Screen, width: number) {
  await mockApi(page, screen.role);
  await signInAs(page, screen.role);
  await page.setViewportSize({ width, height: 900 });
  await page.goto(screen.path);
  await settle(page);
}

async function switchTo(page: Page, language: string) {
  const footer = page.getByRole("contentinfo");
  await footer.getByRole("button", { name: language }).click();
}

for (const screen of SCREENS) {
  for (const width of [300, 1280]) {
    test(`${screen.path} switches to English at ${width}px`, async ({ page }) => {
      await open(page, screen, width);
      await expect(page.locator("html")).toHaveAttribute("lang", "fr");
      await switchTo(page, "English");
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await expect(screen.english(page)).toBeVisible();
      await expect(page.getByText("Français").first()).toBeVisible();
      const failures = await page.evaluate(auditLayout, OPTIONS);
      expect(failures.map((f) => `${f.rule} ${f.target}`).join("\n")).toBe("");
    });
  }
}

test("the language is remembered and set before the first paint", async ({ page }) => {
  await open(page, SCREENS[0], 390);
  await switchTo(page, "English");
  await expect(page.getByRole("link", { name: "Sign in" }).first()).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("listayours.locale"))).toBe("en");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await settle(page);
  await expect(page.getByRole("link", { name: "Sign in" }).first()).toBeVisible();
  await switchTo(page, "Français");
  await expect(page.getByRole("link", { name: "Entrer" }).first()).toBeVisible();
});

test("an English browser gets English by default and can pick French", async ({ browser }) => {
  const context = await browser.newContext({ locale: "en-US" });
  const page = await context.newPage();
  await open(page, SCREENS[0], 1280);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("link", { name: "Sign in" }).first()).toBeVisible();
  await switchTo(page, "Français");
  await expect(page.getByRole("link", { name: "Entrer" }).first()).toBeVisible();
  await context.close();
});

test("the account menu offers the language next to the theme", async ({ page }) => {
  await open(page, SCREENS[2], 1280);
  await page.locator(".identity-trigger").click();
  const menu = page.getByRole("menu");
  await menu.getByRole("menuitemradio", { name: "English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { name: "Dashboard" }).first()).toBeVisible();
});
