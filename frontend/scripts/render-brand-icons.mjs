import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

/**
 * Rasterises app/icon.svg with Chromium: public/apple-touch-icon.png (180 px, ink background,
 * light marks), app/favicon.ico (32 px PNG wrapped in an ICO directory, transparent) and the
 * manifest icons in public/icons/ (light marks on `--bg`; the maskable one shrinks the logo into
 * the 80 % safe zone so launchers can crop it to any shape).
 * Run from frontend/: `node scripts/render-brand-icons.mjs`.
 */
const svg = await readFile(new URL("../app/icon.svg", import.meta.url), "utf8");
const browser = await chromium.launch();

async function render(size, scheme, background, logo = size) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.emulateMedia({ colorScheme: scheme });
  await page.setContent(
    `<body style="margin:0;height:100vh;display:grid;place-items:center;background:${background}">${svg.replace("<svg", `<svg width="${logo}" height="${logo}"`)}</body>`,
  );
  const png = await page.screenshot({ omitBackground: background === "transparent" });
  await page.close();
  return png;
}

function ico(png, size) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(size, 6);
  header.writeUInt8(size, 7);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18);
  return Buffer.concat([header, png]);
}

await writeFile(
  new URL("../public/apple-touch-icon.png", import.meta.url),
  await render(180, "dark", "#121212"),
);
await writeFile(
  new URL("../app/favicon.ico", import.meta.url),
  ico(await render(32, "light", "transparent"), 32),
);
const icon = (name) => new URL(`../public/icons/${name}`, import.meta.url);
await mkdir(icon(""), { recursive: true });
await writeFile(icon("icon-192.png"), await render(192, "light", "#fafafa"));
await writeFile(icon("icon-512.png"), await render(512, "light", "#fafafa"));
await writeFile(icon("maskable-512.png"), await render(512, "light", "#fafafa", 358));
await browser.close();
