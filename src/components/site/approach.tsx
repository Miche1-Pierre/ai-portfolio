import { Reveal } from "@/components/motion/reveal";
import { SectionRule } from "@/components/site/marks";
import { SectionHeader } from "@/components/site/section";
import { ApproachTrack, type Phase } from "@/components/site/approach-track";

// The three phases; the checklists restate each blurb, nothing added.
const phases: Phase[] = [
  {
    title: "Scope & architecture",
    blurb: "We align on the outcome, the constraints and the architecture before a line of code, so the build has a spine.",
    checks: ["Outcome", "Constraints", "Architecture"],
    tone: "blue",
  },
  {
    title: "Build in the loop",
    blurb: "Ship in governed increments, with the right tools in the loop, human approval at each gate, and a real audit trail.",
    checks: ["Governed increments", "Human approval at each gate", "Audit trail"],
    tone: "red",
  },
  {
    title: "Harden & launch",
    blurb: "Security, observability and QA through to production, with the documentation that keeps it maintainable.",
    checks: ["Security", "Observability", "QA", "Documentation"],
    tone: "yellow",
  },
];

/**
 * The approach as one track through three phases (no cards, no grid paper: his verdict on the old
 * boxes, "pas ouf"): the line fills as you scroll, each phase lights up when it is reached.
 */
export function Approach() {
  return (
    <section id="approach" className="scroll-mt-20 pb-20 pt-4 sm:pb-28">
      <div className="container-x">
        <SectionRule className="mb-20 sm:mb-32" seed={3} />
        <Reveal>
          <SectionHeader
            index="03"
            eyebrow="My approach"
            title="How I take an idea to something in production."
            description="Three phases, the same discipline whether it's a startup MVP or a regulated platform."
            className="mb-14 sm:mb-20"
          />
        </Reveal>
        <ApproachTrack phases={phases} />
      </div>
    </section>
  );
}
