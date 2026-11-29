import { Section } from "@/components/site/section";
import { ProjectCard } from "@/components/site/project-card";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { archiveProjects, clientProjects, featuredProjects } from "@/content/projects";

// Same grid for every group so every tile is identical (Pierre's rule).
const GRID = "grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2";

function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-8 flex items-center gap-4">
      <span className="eyebrow">{children}</span>
      <span className="h-px flex-1 bg-rule" />
    </div>
  );
}

export function Work() {
  // one running number across the three groups (01 to 10)
  const numbered = [...featuredProjects, ...clientProjects, ...archiveProjects].map((p, i) => [p.slug, i + 1] as const);
  const n = Object.fromEntries(numbered);

  return (
    <Section
      id="work"
      index="01"
      waterfall
      eyebrow="Selected work"
      title="Products, agents and platforms - shipped, not just prototyped."
      description="Desktop tools I ship on the Microsoft Store, a memory layer for AI, a 13,000-user SaaS rebuilt under load, and AI systems in production for enterprise clients."
    >
      <Stagger className={GRID}>
        {featuredProjects.map((p) => (
          <StaggerItem key={p.slug}>
            <ProjectCard project={p} index={n[p.slug]} />
          </StaggerItem>
        ))}
      </Stagger>

      <div className="mt-20">
        <GroupLabel>Client work</GroupLabel>
        <Stagger className={GRID}>
          {clientProjects.map((p) => (
            <StaggerItem key={p.slug}>
              <ProjectCard project={p} index={n[p.slug]} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      <div className="mt-20">
        <GroupLabel>Archive</GroupLabel>
        <Stagger className={GRID}>
          {archiveProjects.map((p) => (
            <StaggerItem key={p.slug}>
              <ProjectCard project={p} index={n[p.slug]} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </Section>
  );
}
