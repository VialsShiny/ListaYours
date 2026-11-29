import { expect, test } from "@playwright/test";
import { mockApi, settle, signInAs } from "./fixtures";
import { auditLayout } from "./layout-audit";

test("mobile menu lists pages, then theme, then account at 300px", async ({ page }) => {
  await mockApi(page, "owner");
  await signInAs(page, "owner");
  await page.setViewportSize({ width: 300, height: 640 });
  await page.goto("/");
  await settle(page);
  await page.getByRole("button", { name: "Ouvrir le menu" }).click();
  const menu = page.getByRole("dialog");
  const pages = menu.getByRole("navigation", { name: "Navigation principale" });
  await expect(pages.getByRole("link").first()).toBeInViewport({ ratio: 1 });
  const y = (locator: ReturnType<typeof menu.locator>) =>
    locator.evaluate((el) => el.getBoundingClientRect().top);
  const theme = await y(menu.locator(".theme-switch"));
  expect(await y(pages)).toBeLessThan(theme);
  expect(theme).toBeLessThan(await y(menu.locator(".identity-card")));
});

test("signing out needs a confirmation", async ({ page }) => {
  await mockApi(page, "visitor");
  await signInAs(page, "visitor");
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await settle(page);
  await page.getByRole("button", { name: "Ouvrir le menu" }).click();
  await page.getByRole("button", { name: "Sortir" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Annuler" }).click();
  await expect(page.getByRole("button", { name: "Ouvrir le menu" })).toBeVisible();
  await page.getByRole("button", { name: "Ouvrir le menu" }).click();
  await page.getByRole("button", { name: "Sortir" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page.getByRole("link", { name: "Entrer" }).first()).toBeVisible();
});

test("segmented labels are centred in equal segments", async ({ page }) => {
  await mockApi(page, "owner");
  await signInAs(page, "owner");
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/tableau-de-bord");
  await settle(page);
  const nav = page.getByRole("navigation", { name: "Sections du tableau de bord" });
  await expect(nav.locator("a").first()).toBeVisible();
  const offsets = await nav.locator("a").evaluateAll((items) =>
    items.map((item) => {
      const box = item.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(item);
      const text = range.getBoundingClientRect();
      return {
        width: Math.round(box.width),
        dx: Math.abs(box.left + box.width / 2 - (text.left + text.width / 2)),
        dy: Math.abs(box.top + box.height / 2 - (text.top + text.height / 2)),
      };
    }),
  );
  expect(new Set(offsets.map((o) => o.width)).size).toBe(1);
  for (const o of offsets) {
    expect(o.dx).toBeLessThan(1.5);
    expect(o.dy).toBeLessThan(2.5);
  }
});

for (const path of ["/mentions-legales", "/politique-de-confidentialite"]) {
  for (const scheme of ["light", "dark"] as const) {
    for (const width of [300, 1280]) {
      test(`${path} fits at ${width}px in ${scheme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await mockApi(page, "anonymous");
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await settle(page);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(page.getByText("relu par une personne compétente")).toBeVisible();
        const failures = await page.evaluate(auditLayout, {
          minBody: 16,
          minSecondary: 12,
          minTarget: 44,
        });
        expect(failures.map((f) => `${f.rule} ${f.target}`).join("\n")).toBe("");
      });
    }
  }
}

test("legal links are in the footer and on the sign-up screen", async ({ page }) => {
  await mockApi(page, "anonymous");
  await page.goto("/inscription");
  await settle(page);
  for (const name of ["Mentions légales", "Confidentialité"]) {
    await expect(page.getByRole("link", { name }).first()).toBeVisible();
    await expect(page.getByRole("link", { name })).toHaveCount(2);
  }
});
