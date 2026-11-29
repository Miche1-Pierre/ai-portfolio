import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import type { Tone } from "@/components/site/shapes";
import { organizations } from "@/content/site";

// one colour per field, the same in every cell, so the spread of fields reads at a glance
const FIELD_TONE: Record<string, Tone> = {
  AI: "blue",
  Consulting: "yellow",
  SaaS: "green",
  Finance: "green",
  Freight: "red",
  Logistics: "red",
  Automotive: "sky",
  Mobility: "sky",
  "Nuclear medicine": "pink",
  Pharma: "pink",
  GxP: "pink",
  "Research lab": "lime",
  CNRS: "lime",
  Inria: "lime",
};

/**
 * Who Pierre shipped with: a ruled spec-sheet grid, one numbered cell per organisation, with his
 * role there and the organisation's field (up to three tags). A cell with a case study is a link as a
 * whole, tinted blue with an arrow, so it reads as clickable without hovering.
 */
export function Trusted() {
  return (
    <section aria-labelledby="trusted-title" className="pb-16 pt-6 sm:pb-24">
      <div className="container-x">
        <Reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 id="trusted-title" className="title text-[clamp(1.7rem,2.8vw,2.3rem)]">
            Trusted by teams at <span className="accent-word">{organizations.length}</span> organizations
          </h2>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Employers and clients · 2024 - 2026</p>
        </Reveal>
        <ul className="mt-8 grid grid-cols-2 border-l border-t border-rule sm:grid-cols-4">
          {organizations.map((o, i) => {
            const body = (
              <>
                <span className="flex items-start justify-between gap-3">
                  <span className="font-mono text-[10px] tracking-[0.1em] text-subtle">{String(i + 1).padStart(2, "0")}</span>
                  {o.slug ? (
                    <span className="grid size-7 place-items-center rounded-full bg-background/80 text-ink-blue transition-[transform,background-color,color] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-shape-blue group-hover:text-white">
                      <ArrowUpRight className="size-3.5" />
                    </span>
                  ) : null}
                </span>
                <div>
                  <p className="text-lg font-semibold tracking-[-0.03em] sm:text-xl">{o.name}</p>
                  <p className="mt-0.5 text-sm text-foreground/75">{o.role}</p>
                  <ul aria-label={`${o.name}, field`} className="mt-3 flex flex-wrap gap-1">
                    {o.domains.slice(0, 3).map((d) => (
                      <li key={d} className="pill" data-size="sm" data-tone={FIELD_TONE[d] === "blue" ? undefined : FIELD_TONE[d]}>
                        {d}
                      </li>
                    ))}
                  </ul>
                  {/* what the organisation was to Pierre, and the case study when there is one */}
                  <p className="mt-3 flex flex-col items-start gap-1 font-mono text-[11px] uppercase tracking-[0.06em] lg:flex-row lg:items-center lg:gap-2">
                    <span className="text-muted-foreground">{o.kind === "employer" ? "Employer" : "Client"}</span>
                    {o.slug ? (
                      <>
                        <span aria-hidden="true" className="hidden size-1 rounded-full bg-foreground/25 lg:block" />
                        <span className="text-ink-blue underline-offset-2 group-hover:underline">Read the case study</span>
                      </>
                    ) : null}
                  </p>
                </div>
              </>
            );
            const cell = "flex h-full min-h-40 flex-col justify-between gap-6 p-5";
            return (
              <li key={o.name} className="border-b border-r border-rule">
                {o.slug ? (
                  // the whole cell is the link, tinted so it reads as one before the pointer gets there
                  <Link
                    href={`/work/${o.slug}`}
                    aria-label={`${o.name}: read the case study`}
                    className={`group ${cell} bg-tint-blue outline-none transition-colors duration-300 hover:bg-[color-mix(in_oklab,var(--tint-blue),var(--shape-blue)_12%)] focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50`}
                  >
                    {body}
                  </Link>
                ) : (
                  <div className={cell}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
