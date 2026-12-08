"use client";

import { ChoiceMenuGroup } from "@/components/layout/ChoiceMenuGroup";
import { voice } from "@/content/voice";
import { useLocale } from "@/hooks/use-locale";
import { useTheme } from "@/hooks/use-theme";
import { LOCALES, parseLocale } from "@/lib/locale";
import { parseTheme, THEME_SETTINGS } from "@/lib/theme";

/**
 * Theme and language choices inside the account menu.
 */
export function ThemeMenuGroup() {
  const [setting, setTheme] = useTheme();
  const [locale, setLocale] = useLocale();
  return (
    <>
      <ChoiceMenuGroup
        label={voice.theme.label}
        options={THEME_SETTINGS}
        labels={voice.theme}
        value={setting}
        onChange={(value) => setTheme(parseTheme(value))}
      />
      <ChoiceMenuGroup
        label={voice.locale.label}
        options={LOCALES}
        labels={voice.locale}
        value={locale}
        onChange={(value) => setLocale(parseLocale(value) ?? locale)}
      />
    </>
  );
}
