"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type Phase = { title: string; blurb: string; checks: string[]; tone: "blue" | "red" | "yellow" };

const TONE = {
  blue: { on: "bg-shape-blue text-white border-shape-blue", ring: "border-shape-blue text-ink-blue", tick: "bg-shape-blue text-white", ink: "text-ink-blue" },
  red: { on: "bg-shape-red text-white border-shape-red", ring: "border-shape-red text-ink-red", tick: "bg-shape-red text-white", ink: "text-ink-red" },
  yellow: { on: "bg-shape-yellow text-night border-shape-yellow", ring: "border-shape-yellow text-ink-yellow", tick: "bg-shape-yellow text-night", ink: "text-ink-yellow" },
} as const;

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * The approach as one track: a line runs through the three phases (across on desktop, down on
 * phones) and fills as the page scrolls; each phase's marker lights up when the fill reaches it and
 * its checklist ticks in. No cards, no paper: the track is the structure.
 */
export function ApproachTrack({ phases }: { phases: Phase[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const fill = useTransform(scrollYProgress, (v) => (reduce ? 1 : v));
  const [reached, setReached] = useState(reduce ? phases.length : 0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (reduce) return;
    setReached(phases.filter((_, i) => v >= i / phases.length + 0.02).length);
  });

  return (
    <ol ref={ref} className="relative grid gap-12 pl-14 lg:grid-cols-3 lg:gap-10 lg:pl-0 lg:pt-16">
      {/* the track: down the left on phones, across the top on desktop */}
      <span aria-hidden className="absolute bottom-6 left-[21px] top-2 w-px bg-rule lg:hidden">
        <motion.span style={{ scaleY: fill }} className="absolute inset-0 origin-top bg-[linear-gradient(to_bottom,var(--shape-blue),var(--shape-red),var(--shape-yellow))]" />
      </span>
      <span aria-hidden className="absolute left-0 right-0 top-[21px] hidden h-px bg-rule lg:block">
        <motion.span style={{ scaleX: fill }} className="absolute inset-0 origin-left bg-[linear-gradient(to_right,var(--shape-blue),var(--shape-red),var(--shape-yellow))]" />
      </span>

      {phases.map((p, i) => {
        const on = i < reached;
        const t = TONE[p.tone];
        return (
          <li key={p.title} className="relative">
            <span
              className={cn(
                "absolute -left-14 top-0 grid size-11 place-items-center rounded-full border-2 bg-background font-mono text-[12px] transition-[background-color,color,border-color,transform] duration-500 lg:-top-16 lg:left-0",
                on ? cn(t.on, "scale-105") : t.ring
              )}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className={cn("font-mono text-[11px] uppercase tracking-[0.12em]", t.ink)}>Phase {i + 1}</p>
            <h3 className="mt-3 text-[clamp(1.35rem,2vw,1.6rem)] font-medium leading-tight tracking-[-0.025em]">{p.title}</h3>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted-foreground">{p.blurb}</p>
            <ul className="mt-6 space-y-2.5">
              {p.checks.map((c, k) => (
                <motion.li
                  key={c}
                  initial={reduce ? false : { opacity: 0, x: -8 }}
                  animate={on ? { opacity: 1, x: 0 } : { opacity: 0.35, x: 0 }}
                  transition={{ duration: 0.45, ease, delay: on ? 0.12 + k * 0.1 : 0 }}
                  className="flex items-center gap-3 text-[14.5px]"
                >
                  <span className={cn("grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-500", on ? t.tick : "bg-foreground/10 text-transparent")}>
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {c}
                </motion.li>
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
