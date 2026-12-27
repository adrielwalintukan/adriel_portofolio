import { memo } from 'react'
import { Section } from '@/components/shared'
import { Reveal, ScrollRevealText } from '@/components/animations'
import { ExperienceTimeline } from './ExperienceSection'
import { StatsGrid } from './NumbersSection'

const MANIFESTO =
  "I'm Adriel, an Information Systems student who builds AI-powered web and mobile products that solve real, everyday problems, from clean architecture to the last pixel."

const FACTS = [
  { label: 'Internship', title: 'System Development Intern', detail: 'LLDIKTI Wilayah XVI · Remote' },
  { label: 'Studying', title: 'Information Systems', detail: 'Klabat University · 2023 – 2027' },
  { label: 'Recognition', title: 'Best Technical Excellence Award', detail: 'Proxo Coris 2026 · Mobile App Development' },
]

/**
 * About — who Adriel is on the left (manifesto lit word by word on scroll, three quick facts),
 * the experience timeline on the right, and the four headline numbers underneath.
 */
export const AboutSection = memo(function AboutSection() {
  return (
    <Section id="about" className="section-dark">
      <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
        {/* stays in view while the longer timeline scrolls past */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="mb-6 font-mono text-xs uppercase tracking-widest text-accent">About me</p>
          <ScrollRevealText
            text={MANIFESTO}
            highlight={['AI-powered', 'web', 'mobile']}
            className="font-display text-[clamp(1.9rem,3.2vw,3.25rem)] font-extrabold uppercase leading-[0.98] tracking-tight text-foreground"
          />
          <div className="mt-10 grid gap-6 border-t border-border pt-8 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {FACTS.map((fact, i) => (
              <Reveal key={fact.label} delay={i * 0.08}>
                <p className="mb-1.5 font-mono text-xs uppercase tracking-widest text-foreground-subtle">{fact.label}</p>
                <p className="font-display text-xl font-extrabold uppercase leading-tight text-foreground">{fact.title}</p>
                <p className="mt-1 text-sm text-foreground-muted">{fact.detail}</p>
              </Reveal>
            ))}
          </div>
        </div>

        {/* the nav's "Experience" link lands here */}
        <div id="experience" className="scroll-mt-28">
          <p className="mb-6 font-mono text-xs uppercase tracking-widest text-accent">Experience</p>
          <ExperienceTimeline />
        </div>
      </div>

      <div className="mt-16 lg:mt-20">
        <StatsGrid />
      </div>
    </Section>
  )
})
