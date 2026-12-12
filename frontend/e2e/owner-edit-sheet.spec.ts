import { expect, test } from "@playwright/test";
import { mockApi, settle, signInAs } from "./fixtures";

const HREFS: Array<[string, string]> = [
  ["Paramètres de la liste", "/tableau-de-bord#parametres"],
  ["Catégories", "/tableau-de-bord#categories"],
  ["Cadeaux", "/tableau-de-bord#cadeaux"],
  ["Ajouter un cadeau", "/tableau-de-bord#cadeaux"],
  ["Importer un CSV", "/tableau-de-bord#cadeaux"],
  ["Mon compte", "/parametres/compte"],
  ["Voir le tableau de bord", "/tableau-de-bord"],
];

for (const scheme of ["light", "dark"] as const) {
  for (const width of [390, 1280]) {
    test(`owner edit sheet at ${width}px in ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await mockApi(page, "owner");
      await signInAs(page, "owner");
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/l/noel?vue=grille");
      await settle(page);
      const trigger = page.getByRole("button", { name: "Modifier ma liste" });
      const box = await trigger.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
      await trigger.click();
      const sheet = page.getByRole("dialog", { name: "Modifier ma liste" });
      await expect(sheet).toBeVisible();
      for (const [name, href] of HREFS) {
        await expect(sheet.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
      }
      await page.waitForTimeout(400);
      await page.screenshot({ path: `e2e/screenshots/owner-edit-sheet-${width}-${scheme}.png` });
      await page.keyboard.press("Escape");
      await expect(sheet).toBeHidden();
    });
  }
}

test("visitors never see the owner edit button", async ({ page }) => {
  await mockApi(page, "visitor");
  await signInAs(page, "visitor");
  await page.goto("/l/noel?vue=grille");
  await settle(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "Modifier ma liste" })).toHaveCount(0);
});
