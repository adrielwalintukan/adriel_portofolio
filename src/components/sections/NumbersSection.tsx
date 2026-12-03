import { memo } from 'react'
import { AnimatedCounter, Reveal } from '@/components/animations'
import {
  CERTIFICATES_DATA,
  PROJECTS,
  SKILLS_DATA,
  YEARS_EXPERIENCE,
} from '@/lib/constants'
import { cn } from '@/lib/utils'

const STATS = [
  {
    value: YEARS_EXPERIENCE,
    suffix: '+',
    label: 'Years experience',
    note: 'Building web, mobile and AI projects since starting university.',
  },
  {
    // shipped work only; in-development projects are listed but not counted
    value: PROJECTS.filter((p) => !p.inDevelopment).length,
    suffix: '',
    label: 'Projects shipped',
    note: 'From AI assistants to clinic and library management systems.',
    accent: true,
  },
  {
    value: SKILLS_DATA.reduce((n, g) => n + g.skills.length, 0),
    suffix: '',
    label: 'Technologies',
    note: 'Across backend, AI, frontend, mobile and tooling.',
  },
  {
    value: CERTIFICATES_DATA.length,
    suffix: '',
    label: 'Certificates',
    note: 'In cybersecurity, AI, web engineering and testing.',
  },
]

/** Four big counters taken from the data, under About and Experience. */
export const StatsGrid = memo(function StatsGrid() {
  return (
    <div className="grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-4">
      {STATS.map((stat, i) => (
        <Reveal
          key={stat.label}
          delay={i * 0.08}
          className="flex flex-col border-b border-r border-border p-6 sm:p-8"
        >
          <p className="text-sm text-foreground-muted">{stat.note}</p>
          <p
            className={cn(
              'mt-auto pt-8 font-display text-6xl font-black leading-none tabular-nums lg:text-7xl',
              stat.accent ? 'text-accent' : 'text-foreground'
            )}
          >
            <AnimatedCounter to={stat.value} />
            {stat.suffix}
          </p>
          <p className="mt-4 font-mono text-xs uppercase tracking-widest text-foreground">
            {stat.label}
          </p>
        </Reveal>
      ))}
    </div>
  )
})
