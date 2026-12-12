import { expect, test } from "@playwright/test";

test("the manifest, worker and icons answer", async ({ request }) => {
  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.status()).toBe(200);
  const icons = (await manifest.json()).icons.map((icon: { src: string }) => icon.src);
  expect(icons).toEqual(["/icons/icon-192.png", "/icons/icon-512.png", "/icons/maskable-512.png"]);
  for (const path of icons) expect((await request.get(path)).status(), path).toBe(200);
  const worker = await request.get("/sw.js");
  expect(worker.status()).toBe(200);
  expect(worker.headers()["cache-control"]).toContain("no-cache");
  expect(worker.headers()["content-security-policy"]).toContain("worker-src 'self'");
});

test("the home page links the manifest and the iOS standalone metas", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );
  await expect(page.locator('meta[name="mobile-web-app-capable"]')).toHaveAttribute(
    "content",
    "yes",
  );
});

test("offline, a navigation falls back to /hors-ligne and no API answer is cached", async ({
  page,
  context,
}) => {
  await page.goto("/hors-ligne");
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.evaluate(() => fetch("/api/auth/me").catch(() => undefined));
  await context.setOffline(true);
  await page.goto("/l/noel");
  await expect(page.getByRole("heading", { name: "Hors ligne" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Réessayer" })).toHaveAttribute("href", "/");
  const cached = await page.evaluate(async () => {
    const names = await caches.keys();
    const lists = await Promise.all(names.map(async (name) => (await caches.open(name)).keys()));
    return lists.flat().map((request) => new URL(request.url).pathname);
  });
  expect(cached).toContain("/hors-ligne");
  expect(cached.filter((path) => path.startsWith("/api/"))).toEqual([]);
  await context.setOffline(false);
});
