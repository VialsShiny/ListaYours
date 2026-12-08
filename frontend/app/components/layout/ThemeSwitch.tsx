"use client";

import { ChoiceSwitch } from "@/components/layout/ChoiceSwitch";
import { voice } from "@/content/voice";
import { useTheme } from "@/hooks/use-theme";
import { THEME_SETTINGS } from "@/lib/theme";
import { cn } from "@/lib/utils";

type ThemeSwitchProps = { className?: string };

/**
 * Three-way segmented control (system, light, dark).
 */
export function ThemeSwitch({ className }: ThemeSwitchProps) {
  const [setting, setTheme] = useTheme();
  return (
    <ChoiceSwitch
      label={voice.theme.label}
      options={THEME_SETTINGS}
      labels={voice.theme}
      value={setting}
      onChange={setTheme}
      className={cn("theme-switch", className)}
    />
  );
}
