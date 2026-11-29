"use client";

import { useMemo } from "react";
import { voice } from "@/content/voice";
import { useActiveSection } from "@/hooks/use-active-section";
import { cn } from "@/lib/utils";
import type { GiftGroup } from "@/lib/wishlist-groups";

type CategoryBarProps = {
  groups: Array<Pick<GiftGroup<unknown>, "anchor" | "name" | "gifts">>;
};

/**
 * Sticky translucent bar of category anchors with their gift count (grid view). The category
 * the reader is scrolled to is the inverted chip, marked `aria-current="location"`.
 */
export function CategoryBar({ groups }: CategoryBarProps) {
  const anchors = useMemo(() => groups.map((group) => group.anchor), [groups]);
  const active = useActiveSection(anchors);
  if (groups.length === 0) return null;
  return (
    <nav
      aria-label={voice.list.categories}
      className="material sticky-top -mx-1 flex gap-2 overflow-x-auto rounded-[24px] p-3 [scrollbar-width:none] md:flex-wrap"
    >
      {groups.map((group) => (
        <a
          key={group.anchor}
          href={`#${group.anchor}`}
          className={cn("chip shrink-0", active === group.anchor && "chip-active")}
          aria-current={active === group.anchor ? "location" : undefined}
        >
          {group.name}
          <small>{group.gifts.length}</small>
        </a>
      ))}
    </nav>
  );
}
