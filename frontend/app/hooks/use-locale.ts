"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  applyLocale,
  DEFAULT_LOCALE,
  readLocale,
  subscribeLocale,
  type Locale,
} from "@/lib/locale";

/**
 * The reader's language and its setter; the server snapshot is French, like the markup.
 */
export function useLocale(): [Locale, (next: Locale) => void] {
  const locale = useSyncExternalStore(subscribeLocale, readLocale, () => DEFAULT_LOCALE);
  const set = useCallback((next: Locale) => applyLocale(next), []);
  return [locale, set];
}
