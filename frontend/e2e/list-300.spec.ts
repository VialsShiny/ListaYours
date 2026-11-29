import { expect, test, type Page } from "@playwright/test";
import { mockApi, settle, signInAs } from "./fixtures";
import { auditLayout, type Failure } from "./layout-audit";

const OPTIONS = { minBody: 16, minSecondary: 12, minTarget: 44 };
const report = (failures: Failure[]) =>
  failures.map((f) => `${f.rule} — ${f.target} — ${f.detail}`).join("\n");

async function open(page: Page, path: string, dark: boolean, height = 640) {
  if (dark) await page.emulateMedia({ colorScheme: "dark" });
  await mockApi(page, "visitor");
  await signInAs(page, "visitor");
  await page.setViewportSize({ width: 300, height });
  await page.goto(path);
  await settle(page);
}

const box = async (page: Page, selector: string) => {
  const rect = await page.locator(selector).first().boundingBox();
  if (!rect) throw new Error(`${selector} is not rendered`);
  return rect;
};

for (const dark of [false, true]) {
  const theme = dark ? " in dark" : "";

  test(`L1: the Naviguer sheet fits 300px${theme}`, async ({ page }) => {
    await open(page, "/l/noel?vue=naviguer", dark);
    const failures = await page.evaluate(auditLayout, OPTIONS);
    expect(report(failures), report(failures)).toBe("");
    for (const selector of [".navigator-title", ".navigator-info p", ".navigator-price"]) {
      const rect = await box(page, selector);
      expect(rect.x, selector).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width, selector).toBeLessThanOrEqual(300);
    }
  });

  test(`L2: photo, title, price and actions fit 300 × 640 on the gift page${theme}`, async ({
    page,
  }) => {
    await open(page, "/l/noel/c/4?vue=grille", dark);
    const bar = await box(page, ".action-bar");
    expect(bar.y + bar.height).toBeLessThanOrEqual(640.5);
    for (const selector of [".gift-detail-photo", "h1", ".gift-detail-info .price"]) {
      const rect = await box(page, selector);
      expect(rect.y, selector).toBeGreaterThanOrEqual(0);
      expect(rect.y + rect.height, selector).toBeLessThanOrEqual(bar.y + 0.5);
    }
    const failures = await page.evaluate(auditLayout, OPTIONS);
    expect(report(failures), report(failures)).toBe("");
  });

  for (const path of ["/l/noel?vue=naviguer", "/l/noel/c/4?vue=grille"]) {
    test(`L3: the bar stays put and the page end stays reachable on ${path}${theme}`, async ({
      page,
    }) => {
      await open(page, path, dark);
      const before = await box(page, ".action-bar");
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(100);
      const after = await box(page, ".action-bar");
      expect(after).toEqual(before);
      const last = page.locator("footer a, footer button").last();
      await last.scrollIntoViewIfNeeded();
      const rect = await last.boundingBox();
      expect(rect && rect.y + rect.height).toBeLessThanOrEqual(after.y + 0.5);
      await page.keyboard.press("ArrowRight");
      await expect(page.locator(".navigator-counter")).toHaveText(/0[23]\s*\/\s*08/);
    });
  }

  test(`L5: grid prices never cross into the neighbour card${theme}`, async ({ page }) => {
    await open(page, "/l/noel?vue=grille", dark, 900);
    const overlaps = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll(".gift-grid .card"));
      const bad: string[] = [];
      for (const card of cards) {
        const outer = card.getBoundingClientRect();
        for (const price of Array.from(card.querySelectorAll(".price, .price *"))) {
          const rect = price.getBoundingClientRect();
          if (rect.right > outer.right + 1 || rect.left < outer.left - 1) {
            bad.push(`${price.textContent} ${Math.round(rect.right)} > ${Math.round(outer.right)}`);
          }
        }
        for (const other of cards) {
          const next = other.getBoundingClientRect();
          if (other !== card && next.left > outer.left && next.left < outer.right - 1) {
            if (next.top < outer.bottom && next.bottom > outer.top) {
              bad.push(
                `${card.textContent?.slice(0, 20)} overlaps ${other.textContent?.slice(0, 20)}`,
              );
            }
          }
        }
      }
      return bad;
    });
    expect(overlaps).toEqual([]);
    await expect(page.locator(".chip[aria-current='location']")).toHaveCount(1);
    const failures = await page.evaluate(auditLayout, OPTIONS);
    expect(report(failures), report(failures)).toBe("");
  });
}
