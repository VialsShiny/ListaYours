import * as React from "react";
import { cn } from "@/lib/utils";

type SegmentedProps = Omit<React.ComponentProps<"nav">, "ref"> & {
  count: number;
  activeIndex: number;
  as?: "nav" | "div";
};

/**
 * Segmented control whose white pill slides under the active item (260ms, drawer curve).
 * Children are the items (equal width, label centred); the active one carries `aria-current`
 * or `aria-pressed`. `as="div"` renders a plain group for button switches.
 */
export function Segmented({
  count,
  activeIndex,
  as: Tag = "nav",
  className,
  style,
  children,
  ...props
}: SegmentedProps) {
  const vars = {
    ...style,
    "--n": count,
    "--active": Math.max(0, activeIndex),
  } as React.CSSProperties;
  return (
    <Tag className={cn("segmented segmented-sliding", className)} style={vars} {...props}>
      <span className="segmented-indicator" aria-hidden="true" />
      {children}
    </Tag>
  );
}
