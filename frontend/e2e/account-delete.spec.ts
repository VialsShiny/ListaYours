import { expect, test } from "@playwright/test";
import { mockApi, settle, signInAs } from "./fixtures";

const WIDTH = 300;

for (const scheme of ["light", "dark"] as const) {
  test(`account deletion dialog at ${WIDTH}px in ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await mockApi(page, "visitor");
    const deletions: string[] = [];
    await page.route("**/api/account", async (route) => {
      if (route.request().method() !== "DELETE") return route.fallback();
      deletions.push(route.request().postData() ?? "");
      return route.fulfill({ status: 204, body: "" });
    });
    await signInAs(page, "visitor");
    await page.setViewportSize({ width: WIDTH, height: 700 });
    await page.goto("/parametres/compte");
    await settle(page);

    const zone = page.locator("#suppression");
    await zone.scrollIntoViewIfNeeded();
    await expect(zone).toContainText("30 jours");
    await zone.getByRole("button", { name: "Supprimer mon compte" }).click();

    const dialog = page.getByRole("alertdialog");
    await expect(dialog).toBeVisible();
    const box = await dialog.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(WIDTH);
    const confirm = dialog.getByRole("button", { name: "Supprimer mon compte" });
    await expect(confirm).toBeDisabled();
    await dialog.getByLabel("Mot de passe actuel", { exact: false }).fill("motdepasse123");
    await expect(confirm).toBeEnabled();
    await confirm.click();

    await expect(page).toHaveURL("/");
    expect(deletions).toEqual([JSON.stringify({ password: "motdepasse123" })]);
    await expect(page.getByText("Compte supprimé", { exact: false })).toBeVisible();
    await expect(page.getByRole("button", { name: "Ouvrir le menu" })).toBeVisible();
  });
}
