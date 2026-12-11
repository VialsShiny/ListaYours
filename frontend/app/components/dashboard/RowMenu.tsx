"use client";

import { Menu } from "@base-ui/react/menu";
import { Ellipsis } from "lucide-react";
import type { RowAction } from "@/components/dashboard/SwipeRow";
import { cn } from "@/lib/utils";

type RowMenuProps = { label: string; actions: RowAction[] };

/**
 * The `⋯` menu of a dashboard row: the same actions as the swipe, reachable by keyboard and mouse.
 */
export function RowMenu({ label, actions }: RowMenuProps) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="btn btn-icon -ml-1 shrink-0" aria-label={label}>
        <Ellipsis aria-hidden="true" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={6} className="identity-positioner">
          <Menu.Popup className="identity-popup" aria-label={label}>
            {actions.map((action) => (
              <Menu.Item
                key={action.label}
                className={cn("identity-item gap-2.5", action.destructive && "text-accent")}
                disabled={action.busy}
                aria-busy={action.busy || undefined}
                onClick={action.onSelect}
              >
                <action.icon className="size-4 shrink-0" aria-hidden="true" />
                {action.label}
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
