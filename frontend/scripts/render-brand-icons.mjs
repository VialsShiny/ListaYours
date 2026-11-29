import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

/**
 * Rasterises app/icon.svg with Chromium: public/apple-touch-icon.png (180 px, ink background,
 * light marks) and app/favicon.ico (32 px PNG wrapped in an ICO directory, transparent).
 * Run from frontend/: `node scripts/render-brand-icons.mjs`.
 */
const svg = await readFile(new URL("../app/icon.svg", import.meta.url), "utf8");
const browser = await chromium.launch();

async function render(size, scheme, background) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.emulateMedia({ colorScheme: scheme });
  await page.setContent(
    `<body style="margin:0;background:${background}">${svg.replace("<svg", `<svg width="${size}" height="${size}"`)}</body>`,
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
await browser.close();
