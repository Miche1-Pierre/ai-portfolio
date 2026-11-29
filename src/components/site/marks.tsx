import { Grove } from "@/components/fx/grove";
import { cn } from "@/lib/utils";

/**
 * Blueprint marks (DA v3.1): the technical-drawing details that make the square DA Pierre's own.
 * All decorative (aria-hidden).
 */

/** A small "+" registration mark in currentColor. Position it with absolute classes. */
export function PlusMark({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("pointer-events-none absolute size-[11px] text-foreground/35", className)}>
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current" />
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-current" />
    </span>
  );
}

/**
 * Section separator: a hairline running out to the page's edges (fading there), a plus mark at each
 * end of the content column, and a pixel grove growing along it with a waterfall off each end on wide
 * screens (`waterfalls={false}` leaves them out). `seed` (the section's number) varies the grove.
 * The line sits at the top of the box; give it room below (`mb-20 sm:mb-32`) for the vines and pools.
 */
export function SectionRule({ className, seed = 1, waterfalls = true }: { className?: string; seed?: number; waterfalls?: boolean }) {
  return (
    <div aria-hidden="true" className={cn("relative h-px", className)}>
      <span className="absolute left-[calc(50%-50vw)] top-0 h-px w-screen bg-[linear-gradient(to_right,transparent,var(--rule)_7%,var(--rule)_93%,transparent)]" />
      <PlusMark className="-left-[5px] -top-[5px]" />
      <PlusMark className="-right-[5px] -top-[5px]" />
      <Grove seed={seed} waterfalls={waterfalls} className="absolute left-[calc(50%-50vw)] w-screen" />
    </div>
  );
}

/** Crop marks: four small corner ticks just outside a box (the parent must be `relative`). */
export function CropMarks({ className }: { className?: string }) {
  const tick = "pointer-events-none absolute size-3 border-foreground/30";
  return (
    <span aria-hidden="true" className={cn("pointer-events-none absolute -inset-2", className)}>
      <span className={cn(tick, "left-0 top-0 border-l border-t")} />
      <span className={cn(tick, "right-0 top-0 border-r border-t")} />
      <span className={cn(tick, "bottom-0 left-0 border-b border-l")} />
      <span className={cn(tick, "bottom-0 right-0 border-b border-r")} />
    </span>
  );
}
