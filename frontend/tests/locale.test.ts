import { afterEach, describe, expect, it } from "vitest";
import {
  LOCALE_BOOT_SCRIPT,
  LOCALE_KEY,
  localeFromLanguage,
  localized,
  parseLocale,
  setCurrentLocale,
} from "@/lib/locale";
import { voice } from "@/content/voice";
import { voiceEn } from "@/content/voice.en";
import { voiceFr } from "@/content/voice.fr";
import { formatDate, formatPrice } from "@/lib/format";

const nbsp = (text: string) => text.replace(/[  ]/g, " ");

afterEach(() => setCurrentLocale("fr"));

describe("locale", () => {
  it("accepts only the two supported values", () => {
    expect(parseLocale("fr")).toBe("fr");
    expect(parseLocale("en")).toBe("en");
    expect(parseLocale("de")).toBeNull();
    expect(parseLocale(null)).toBeNull();
  });

  it("maps any French browser language to fr and the rest to en", () => {
    expect(localeFromLanguage("fr-CA")).toBe("fr");
    expect(localeFromLanguage("FR")).toBe("fr");
    expect(localeFromLanguage("en-US")).toBe("en");
    expect(localeFromLanguage(undefined)).toBe("en");
  });

  it("boots from the same storage key and falls back to the browser language", () => {
    expect(LOCALE_BOOT_SCRIPT).toContain(LOCALE_KEY);
    expect(LOCALE_BOOT_SCRIPT).toContain("navigator.language");
    expect(LOCALE_BOOT_SCRIPT).toContain("documentElement.lang");
  });

  it("serves the copy of the current locale through one object", () => {
    const copy = localized({ a: { b: "fr" } }, { a: { b: "en" } });
    expect(copy.a.b).toBe("fr");
    setCurrentLocale("en");
    expect(copy.a.b).toBe("en");
    expect(voice.nav.list).toBe(voiceEn.nav.list);
    expect(voice.list.eyebrow(2)).toBe("My list · 2 gifts");
    setCurrentLocale("fr");
    expect(voice.nav.list).toBe(voiceFr.nav.list);
  });

  it("formats prices and dates in the current locale", () => {
    expect(nbsp(formatPrice("199.00") ?? "")).toBe("199,00 €");
    expect(formatDate("2026-11-08T10:00:00Z")).toBe("8 novembre 2026");
    setCurrentLocale("en");
    expect(nbsp(formatPrice("199.00") ?? "")).toBe("€199.00");
    expect(formatDate("2026-11-08T10:00:00Z")).toBe("8 November 2026");
  });
});
