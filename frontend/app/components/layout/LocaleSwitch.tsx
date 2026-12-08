"use client";

import { ChoiceSwitch } from "@/components/layout/ChoiceSwitch";
import { voice } from "@/content/voice";
import { useLocale } from "@/hooks/use-locale";
import { LOCALES } from "@/lib/locale";
import { cn } from "@/lib/utils";

type LocaleSwitchProps = { className?: string };

/**
 * French / English switch, remembered in `localStorage`.
 */
export function LocaleSwitch({ className }: LocaleSwitchProps) {
  const [locale, setLocale] = useLocale();
  return (
    <ChoiceSwitch
      label={voice.locale.label}
      options={LOCALES}
      labels={voice.locale}
      value={locale}
      onChange={setLocale}
      className={cn("locale-switch", className)}
    />
  );
}
