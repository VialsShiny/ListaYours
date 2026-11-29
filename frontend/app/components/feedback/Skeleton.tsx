import { cn } from "@/lib/utils";

type SkeletonProps = { className?: string };

/**
 * Pulsing placeholder block; size it with `className`. Hidden from assistive tech: the
 * container carries `aria-busy`.
 */
export function Skeleton({ className }: SkeletonProps) {
  return <div aria-hidden="true" className={cn("skeleton", className)} />;
}

export function SkeletonRows({ count = 3, label }: { count?: number; label?: string }) {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      {label ? (
        <span role="status" className="sr-only">
          {label}
        </span>
      ) : null}
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="h-16 w-full rounded-[20px]" />
      ))}
    </div>
  );
}
