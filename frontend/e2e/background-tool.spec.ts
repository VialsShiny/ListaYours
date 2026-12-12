import { expect, test } from "@playwright/test";
import { IMAGE_ID, mockApi, settle, signInAs } from "./fixtures";
import { auditLayout } from "./layout-audit";

const SVG = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="60"><rect width="80" height="60" fill="#fff"/><rect x="20" y="15" width="40" height="30" fill="#c0392b"/></svg>',
);

for (const dark of [false, true]) {
  test(`white background tool at 300px${dark ? " in dark" : ""}`, async ({ page }) => {
    if (dark) await page.emulateMedia({ colorScheme: "dark" });
    await mockApi(page, "owner");
    await signInAs(page, "owner");
    await page.setViewportSize({ width: 300, height: 900 });
    await page.goto("/tableau-de-bord");
    await settle(page);
    await page.getByRole("button", { name: "Ajouter un cadeau" }).first().click();
    await page.getByRole("button", { name: "Retirer le fond blanc" }).click();
    await page
      .getByLabel(/choisis un fichier/)
      .setInputFiles({ name: "cadeau.svg", mimeType: "image/svg+xml", buffer: SVG });
    await expect(page.getByLabel(/Tolérance/)).toBeVisible();
    const canvas = page.getByLabel(/Aperçu sur damier/);
    await expect(canvas).toBeVisible();
    const corner = await canvas.evaluate(
      (el: HTMLCanvasElement) => el.getContext("2d")!.getImageData(0, 0, 1, 1).data[3],
    );
    expect(corner).toBe(0);
    await expect(page.locator("a[download], [download]")).toHaveCount(0);
    await page.getByLabel(/Tolérance/).fill("60");
    await page.screenshot({
      path: `e2e/screenshots/fond-blanc-300${dark ? "-sombre" : ""}.png`,
    });
    const overflow = await page.evaluate(auditLayout, {
      minBody: 16,
      minSecondary: 12,
      minTarget: 44,
    });
    expect(
      overflow.filter((f) => /Fermer|Utiliser|range|file|canvas|checkerboard/.test(f.target)),
    ).toEqual([]);

    const upload = page.waitForRequest((req) => req.url().endsWith("/api/owner/images"));
    await page.getByRole("button", { name: "Utiliser cette image" }).click();
    expect((await upload).headers()["content-type"]).toMatch(/^image\/(webp|png)$/);
    const saved = `${new URL(page.url()).origin}/api/images/${IMAGE_ID}`;
    await expect(page.getByText("Image enregistrée.")).toBeVisible();
    await expect(page.locator("#gift-image")).toHaveValue(saved);
    await expect(page.getByRole("img", { name: "Aperçu de l'image du cadeau" })).toBeVisible();
    await page.locator("#gift-name").fill("Cadeau détouré");
    const create = page.waitForRequest(
      (req) => req.method() === "POST" && req.url().endsWith("/api/owner/gifts"),
    );
    await page.getByRole("button", { name: "Enregistrer" }).click();
    expect((await create).postDataJSON().image_url).toBe(saved);
  });
}
