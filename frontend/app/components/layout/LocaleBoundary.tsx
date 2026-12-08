"use client";

import { Fragment } from "react";
import { useLocale } from "@/hooks/use-locale";
import { setCurrentLocale } from "@/lib/locale";

/**
 * Keeps the dictionaries on the reader's locale and remounts the page when it changes, so every
 * component below re-reads its copy. Setting the module locale during render is deliberate:
 * children rendered in the same pass must already see the new language.
 */
export function LocaleBoundary({ children }: { children: React.ReactNode }) {
  const [locale] = useLocale();
  setCurrentLocale(locale);
  return <Fragment key={locale}>{children}</Fragment>;
}
