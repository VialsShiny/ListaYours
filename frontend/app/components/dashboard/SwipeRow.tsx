"use client";

import type { LucideIcon } from "lucide-react";
import { RowMenu } from "@/components/dashboard/RowMenu";
import { Spinner } from "@/components/feedback/Spinner";
import { SortableRow } from "@/components/dashboard/SortableRow";
import { useSwipeReveal } from "@/hooks/use-swipe-reveal";
import { cn } from "@/lib/utils";

export type RowAction = {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
  destructive?: boolean;
  busy?: boolean;
};

type SwipeRowProps = {
  id: number | string;
  handleLabel: string;
  menuLabel: string;
  actions: RowAction[];
  menu?: boolean;
  className?: string;
  children: React.ReactNode;
};

/**
 * One 44 px icon button per action plus the 16 px gaps between them (104 px for two).
 */
const revealWidth = (count: number) => count * 44 + (count - 1) * 16;

/**
 * Sortable row whose content swipes left to uncover its actions. The drag handle (first child of
 * `SortableRow`) owns the vertical drag; the surface owns the horizontal swipe. The `⋯` menu
 * offers the same actions without a gesture.
 */
export function SwipeRow({
  id,
  handleLabel,
  menuLabel,
  actions,
  menu = true,
  className,
  children,
}: SwipeRowProps) {
  const swipe = useSwipeReveal(revealWidth(actions.length));

  return (
    <SortableRow id={id} handleLabel={handleLabel} className={cn("swipe-row", className)}>
      {swipe.revealing ? (
        <div className="swipe-actions" data-open={swipe.open ? "true" : undefined}>
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              className={cn("btn btn-icon", action.destructive && "text-accent")}
              aria-label={action.label}
              aria-busy={action.busy || undefined}
              disabled={action.busy}
              tabIndex={swipe.open ? 0 : -1}
              onClick={() => {
                swipe.close();
                action.onSelect();
              }}
            >
              {action.busy ? <Spinner size="sm" /> : <action.icon aria-hidden="true" />}
            </button>
          ))}
        </div>
      ) : null}
      <div
        {...swipe.surfaceProps}
        className="swipe-surface"
        data-open={swipe.open ? "true" : undefined}
      >
        {children}
        {menu ? <RowMenu label={menuLabel} actions={actions} /> : null}
      </div>
    </SortableRow>
  );
}
