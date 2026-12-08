"use client";

import { useId } from "react";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/utils";

type ChoiceSwitchProps<T extends string> = {
  label: string;
  options: T[];
  labels: Record<T, string>;
  value: T;
  onChange: (next: T) => void;
  className?: string;
};

/**
 * Labelled segmented control of pressed buttons with 44px targets (theme, language).
 */
export function ChoiceSwitch<T extends string>({
  label,
  options,
  labels,
  value,
  onChange,
  className,
}: ChoiceSwitchProps<T>) {
  const labelId = useId();
  return (
    <div className={cn("choice-switch flex flex-col gap-2", className)}>
      <span id={labelId} className="field-label">
        {label}
      </span>
      <Segmented
        as="div"
        role="group"
        aria-labelledby={labelId}
        count={options.length}
        activeIndex={options.indexOf(value)}
      >
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {labels[option]}
          </button>
        ))}
      </Segmented>
    </div>
  );
}
