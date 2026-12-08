import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const APP = join(__dirname, "..", "app");

/**
 * Only the dictionaries may hold copy. Everything else under `app/` is scanned for accented
 * letters and French quotes once `/** *\/` comment blocks are removed. Unaccented French
 * ("Nom", "Fermer") slips through: the dictionaries' `satisfies` check and a reader's eye
 * cover those. The windows-1252 decoding table in `lib/csv-file.ts` is data, not copy.
 */
const ALLOWED_DIRS = ["content"];
const ALLOWED_LINES = [/WINDOWS_1252_C1 =/];
const FRENCH = /[àâäéèêëîïôöûùüçœÀÂÉÈÊËÎÏÔÛÙÜÇŒ«»]/;

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return ALLOWED_DIRS.includes(relative(APP, path)) ? [] : sources(path);
    }
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

function stripDocComments(code: string): string {
  return code.replace(/\/\*\*[\s\S]*?\*\//g, "");
}

/**
 * `voice` resolves the locale when a key is read, so a module-level alias (`const copy =
 * voice.landing`, a `SECTIONS` array built at import time) freezes French. Pages' metadata, the
 * share image and `site-metadata.ts` are server-rendered French by decision 93.
 */
const SERVER_ONLY = [/\/page\.tsx$/, /opengraph-image\.tsx$/, /lib\/site-metadata\.ts$/];
const OPENS_BLOCK = /^(export )?const \w+(: [^=]+)? = [[{]/;
const CLOSES_BLOCK = /^[\]}]/;

function moduleLevelCaptures(code: string): string[] {
  const found: string[] = [];
  let inBlock = false;
  code.split("\n").forEach((line, index) => {
    if (OPENS_BLOCK.test(line) && !/[\]}],?;?$/.test(line)) inBlock = true;
    if ((inBlock || /^(export )?const /.test(line)) && /\b(voice|legal)\./.test(line)) {
      found.push(`${index + 1}: ${line.trim()}`);
    }
    if (CLOSES_BLOCK.test(line)) inBlock = false;
  });
  return found;
}

describe("components and libraries", () => {
  it("read the dictionaries at render time, never at import time", () => {
    const offenders = sources(APP)
      .filter((path) => !SERVER_ONLY.some((pattern) => pattern.test(path)))
      .flatMap((path) =>
        moduleLevelCaptures(readFileSync(path, "utf8")).map(
          (hit) => `${relative(APP, path)}:${hit}`,
        ),
      );
    expect(offenders).toEqual([]);
  });

  it("keep every French word in app/content", () => {
    const offenders = sources(APP).flatMap((path) =>
      stripDocComments(readFileSync(path, "utf8"))
        .split("\n")
        .map((line, index) => ({ line, index }))
        .filter(({ line }) => FRENCH.test(line) && !ALLOWED_LINES.some((ok) => ok.test(line)))
        .map(({ line, index }) => `${relative(APP, path)}:${index + 1}: ${line.trim()}`),
    );
    expect(offenders).toEqual([]);
  });
});
