"use client";

import { Menu } from "@base-ui/react/menu";

type ChoiceMenuGroupProps<T extends string> = {
  label: string;
  options: T[];
  labels: Record<T, string>;
  value: T;
  onChange: (next: string) => void;
};

/**
 * A choice inside the account menu: a radio group whose items keep the menu open.
 */
export function ChoiceMenuGroup<T extends string>({
  label,
  options,
  labels,
  value,
  onChange,
}: ChoiceMenuGroupProps<T>) {
  return (
    <Menu.Group className="identity-group">
      <Menu.GroupLabel className="identity-group-label">{label}</Menu.GroupLabel>
      <Menu.RadioGroup value={value} onValueChange={(next) => onChange(String(next))}>
        {options.map((option) => (
          <Menu.RadioItem
            key={option}
            value={option}
            closeOnClick={false}
            className="identity-item identity-radio"
          >
            <Menu.RadioItemIndicator className="identity-radio-dot" keepMounted />
            {labels[option]}
          </Menu.RadioItem>
        ))}
      </Menu.RadioGroup>
    </Menu.Group>
  );
}
