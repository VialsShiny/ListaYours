import { cn } from "@/lib/utils";

type SpinnerProps = {
  label?: string;
  size?: "sm" | "md";
  centered?: boolean;
  className?: string;
};

/**
 * Round loader. `centered` fills its container and centres the ring; `label` is read by screen
 * readers. Reduced motion swaps the rotation for a soft pulse (CSS only).
 */
export function Spinner({ label, size = "md", centered = false, className }: SpinnerProps) {
  const ring = <span aria-hidden="true" className={cn("spinner", size === "sm" && "spinner-sm")} />;
  if (!centered && !label) return ring;
  return (
    <span role="status" className={cn(centered && "spinner-wrap", className)}>
      {ring}
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}
