export type Locale = "fr" | "en";

export const LOCALES: Locale[] = ["fr", "en"];
export const LOCALE_KEY = "listayours.locale";
export const LOCALE_EVENT = "listayours:locale";
export const DEFAULT_LOCALE: Locale = "fr";

/**
 * Inline script for `<head>`: sets `<html lang>` from the stored choice, else from the browser
 * language, before the first paint.
 */
export const LOCALE_BOOT_SCRIPT = `(function(){try{var v=localStorage.getItem("${LOCALE_KEY}");if(v!=="fr"&&v!=="en"){v=/^fr/i.test(navigator.language)?"fr":"en"}document.documentElement.lang=v}catch(e){}})();`;

export function parseLocale(value: unknown): Locale | null {
  return value === "fr" || value === "en" ? value : null;
}

/**
 * The browser's language, narrowed to a supported locale: anything French is `fr`, the rest `en`.
 */
export function localeFromLanguage(language: string | undefined): Locale {
  return /^fr/i.test(language ?? "") ? "fr" : "en";
}

let current: Locale = DEFAULT_LOCALE;

/**
 * The locale the running code renders with. On the server and during hydration it is `fr`;
 * `LocaleBoundary` moves it to the reader's choice before the client re-renders.
 */
export function currentLocale(): Locale {
  return current;
}

export function setCurrentLocale(locale: Locale): void {
  current = locale;
}

/**
 * Intl tag for prices and dates in the current locale.
 */
export function intlLocale(): string {
  return current === "en" ? "en-GB" : "fr-FR";
}

export function readLocale(): Locale {
  try {
    return (
      parseLocale(window.localStorage.getItem(LOCALE_KEY)) ?? localeFromLanguage(navigator.language)
    );
  } catch {
    return current;
  }
}

/**
 * Stores the choice, mirrors it on `<html lang>` and tells every mounted switch.
 */
export function applyLocale(locale: Locale): void {
  document.documentElement.lang = locale;
  try {
    window.localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    current = locale;
  }
  window.dispatchEvent(new CustomEvent(LOCALE_EVENT, { detail: locale }));
}

export function subscribeLocale(onChange: () => void): () => void {
  window.addEventListener(LOCALE_EVENT, onChange);
  return () => window.removeEventListener(LOCALE_EVENT, onChange);
}

/**
 * One object that reads as the current locale's copy: `voice.nav.list` resolves against the
 * French or English dictionary at access time, so call sites keep a plain import and re-render
 * through `LocaleBoundary`, which remounts the page when the locale changes.
 */
export function localized<T extends object>(fr: T, en: T): T {
  const byLocale: Record<Locale, T> = { fr, en };
  return new Proxy(fr, {
    get: (_target, key) => Reflect.get(byLocale[current], key),
  });
}
