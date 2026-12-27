import { memo, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { EXPERIENCE_TIMELINE, type TimelineItem } from '@/lib/constants'
import { Reveal } from '@/components/animations'
import { scrollToProject } from '@/lib/scrollToProject'

/**
 * Experience — a compact timeline for the right half of About: logo, role and year up top, then what
 * was done; the accent line grows with scroll progress.
 */
export const ExperienceTimeline = memo(function ExperienceTimeline() {
  const listRef = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start center', 'end center'] })
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <div className="relative">
      <div className="absolute bottom-2 left-[19px] top-2 w-px bg-border-hover" aria-hidden="true" />
      <motion.div style={{ scaleY: lineScale }} className="absolute bottom-2 left-[19px] top-2 w-px origin-top bg-accent" aria-hidden="true" />

      <ol ref={listRef} className="space-y-8">
        {EXPERIENCE_TIMELINE.map((item, i) => (
          <li key={item.id} className="relative grid grid-cols-[40px_1fr] gap-4">
            <Reveal delay={i * 0.05}>
              {item.logo ? (
                <img
                  src={item.logo}
                  alt={`${item.role} logo`}
                  width={40}
                  height={40}
                  loading="lazy"
                  className="relative h-10 w-10 rounded-lg object-cover ring-4 ring-background"
                />
              ) : (
                <span className="relative mt-3 ml-3 block h-4 w-4 rounded-full border-[3px] border-background bg-accent" aria-hidden="true" />
              )}
            </Reveal>
            <Reveal delay={i * 0.05 + 0.05} className="min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="font-display text-xl font-black uppercase leading-tight tracking-tight text-foreground">{item.title}</h3>
                <span className="font-mono text-[11px] uppercase tracking-wider text-foreground-subtle">{item.year}</span>
              </div>
              <p className="mt-0.5 text-sm text-foreground">
                {item.role}
                <span className="ml-2 rounded-full border border-border-hover px-2 py-0.5 align-middle font-mono text-[10px] uppercase tracking-wider text-foreground-muted">
                  {item.category}
                </span>
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground-muted">{item.description}</p>
              {item.projects?.some((p) => p.contribution) && (
                <div className="mt-3 space-y-1.5 text-sm leading-relaxed text-foreground-muted">
                  <h4 className="font-semibold text-foreground">My contribution</h4>
                  {item.projects.map((p) => p.contribution && (
                    <p key={p.projectId}><strong className="text-foreground">{p.label}</strong> · {p.contribution}</p>
                  ))}
                </div>
              )}
              {item.technologies && <p className="mt-2 font-mono text-[11px] text-foreground-subtle">{item.technologies.join(' · ')}</p>}
              {(item.projects || item.article) && (
                <div className="mt-4 flex flex-wrap items-start gap-2">
                  {item.article && (
                    <a
                      href={item.article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-border-hover px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-foreground transition-colors hover:border-accent hover:text-accent"
                    >
                      {item.article.label} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {item.projects && <SeeProjectMenu projects={item.projects} />}
                </div>
              )}
              {item.children && (
                <ul className="mt-3 space-y-2.5 border-l border-border pl-4">
                  {item.children.map((child) => (
                    <li key={child.id} className="flex items-start gap-2.5">
                      {child.logo && (
                        <img src={child.logo} alt={`${child.role} logo`} width={24} height={24} loading="lazy" className="mt-0.5 h-6 w-6 shrink-0 rounded-md object-cover" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground-muted">{child.title}</p>
                        <p className="text-xs text-foreground-subtle">
                          {child.role} · <span className="font-mono uppercase tracking-wider">{child.year}</span>
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  )
})

/** Open the selected project's folder in AdrielOS. */
const SeeProjectMenu = memo(function SeeProjectMenu({
  projects,
}: {
  projects: NonNullable<TimelineItem['projects']>
}) {
  return (
    <details className="group/menu min-w-0 flex-1 basis-36">
      <summary className="group/trigger inline-flex cursor-pointer list-none items-center gap-2 rounded-full border border-accent/50 bg-accent/10 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-accent transition-colors hover:border-accent hover:bg-accent hover:text-paper group-open/menu:border-accent group-open/menu:bg-accent group-open/menu:text-paper [&::-webkit-details-marker]:hidden">
        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
        See project
        <ChevronDown
          className="h-3.5 w-3.5 transition-transform duration-200 group-open/menu:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <ul className="mt-2 w-full max-w-sm overflow-hidden rounded-xl border border-border-hover bg-background shadow-elevated">
        {projects.map((project) => (
          <li key={project.label} className="border-b border-border last:border-b-0">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.closest('details')?.removeAttribute('open')
                scrollToProject(project.projectId)
              }}
              className="group/item flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm text-foreground-muted transition-colors hover:bg-surface-hover hover:text-accent"
            >
              {project.label}
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover/item:opacity-100" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </details>
  )
})
