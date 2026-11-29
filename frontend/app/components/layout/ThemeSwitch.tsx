"use client";

import { useId } from "react";
import { Segmented } from "@/components/ui/segmented";
import { voice } from "@/content/voice";
import { useTheme } from "@/hooks/use-theme";
import { THEME_SETTINGS } from "@/lib/theme";
import { cn } from "@/lib/utils";

type ThemeSwitchProps = { className?: string };

/**
 * Three-way segmented control (system, light, dark) with 44px targets.
 */
export function ThemeSwitch({ className }: ThemeSwitchProps) {
  const [setting, setTheme] = useTheme();
  const labelId = useId();
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <span id={labelId} className="field-label">
        {voice.theme.label}
      </span>
      <Segmented
        as="div"
        role="group"
        aria-labelledby={labelId}
        count={THEME_SETTINGS.length}
        activeIndex={THEME_SETTINGS.indexOf(setting)}
        className="theme-switch"
      >
        {THEME_SETTINGS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={setting === option}
            onClick={() => setTheme(option)}
          >
            {voice.theme[option]}
          </button>
        ))}
      </Segmented>
    </div>
  );
}
