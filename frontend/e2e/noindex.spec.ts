import { expect, test } from "@playwright/test";
import { mockApi } from "./fixtures";

const ROBOTS = "noindex, nofollow";

test("the home page carries the noindex header, meta and share image", async ({
  page,
  request,
}) => {
  await mockApi(page, "anonymous");
  const response = await page.goto("/");
  expect(response?.headers()["x-robots-tag"]).toBe(ROBOTS);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", ROBOTS);
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(image).toBeTruthy();
  expect((await request.get(image!)).status()).toBe(200);
});

test("icons answer, no sitemap, robots.txt forbids nothing", async ({ request }) => {
  for (const path of ["/favicon.ico", "/apple-touch-icon.png", "/icon.svg", "/logo.svg"]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  expect((await request.get("/sitemap.xml")).status()).toBe(404);
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).not.toMatch(/disallow|sitemap/i);
});
