import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { ArrowUpRight, X } from 'lucide-react'
import { CERTIFICATES_DATA, PROJECTS, type Certificate, type Project } from '@/lib/constants'

const LISTED = PROJECTS.filter((p) => !p.inDevelopment)
const pad = (n: number) => String(n).padStart(2, '0')

/**
 * A modal list whose rows show a floating preview that follows the cursor (mouse only; touch just taps).
 * `preview` renders the media for the hovered row.
 */
function HoverList<T>({
  title,
  items,
  keyOf,
  row,
  preview,
  onPick,
  onClose,
}: {
  title: string
  items: T[]
  keyOf: (item: T) => string
  row: (item: T, i: number) => ReactNode
  preview: (item: T) => ReactNode
  onPick: (item: T) => void
  onClose: () => void
}) {
  const [hovered, setHovered] = useState<T | null>(null)
  const [fine] = useState(() => typeof window !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 300, damping: 30 })
  const springY = useSpring(y, { stiffness: 300, damping: 30 })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const track = (e: MouseEvent) => {
    x.set(e.clientX)
    y.set(e.clientY)
  }

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        onMouseMove={fine ? track : undefined}
        onMouseLeave={() => setHovered(null)}
        className="max-h-[85svh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border bg-surface shadow-elevated"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-5 py-4">
          <p className="font-display text-xl font-black uppercase tracking-tight text-foreground">{title}</p>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-foreground-muted hover:bg-surface-hover hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>
        <ul>
          {items.map((item, i) => (
            <li key={keyOf(item)} className="border-b border-border last:border-b-0">
              <button
                onClick={() => onPick(item)}
                onMouseEnter={() => setHovered(item)}
                onFocus={() => setHovered(item)}
                className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover"
              >
                {row(item, i)}
                <ArrowUpRight className="h-4 w-4 text-foreground-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {fine && (
        <AnimatePresence>
          {hovered && (
            // outer div follows the cursor (framer owns its transform); the inner box does the offset
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.2 }}
              style={{ x: springX, y: springY }}
              className="pointer-events-none fixed left-0 top-0 z-[115]"
            >
              <div className="w-72 -translate-x-1/2 -translate-y-[112%] overflow-hidden rounded-xl border border-border-hover bg-black shadow-elevated">
                {preview(hovered)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>,
    document.body
  )
}

/** Every project; hovering plays its demo (muted) next to the cursor, a click opens the gallery. */
export function ProjectList({ onPick, onClose }: { onPick: (p: Project) => void; onClose: () => void }) {
  return (
    <HoverList
      title="All projects"
      items={LISTED}
      keyOf={(p) => p.id}
      onPick={onPick}
      onClose={onClose}
      row={(p, i) => (
        <>
          <span className="font-mono text-xs text-foreground-subtle">{pad(i + 1)}</span>
          <span className="min-w-0">
            <span className="block truncate font-display text-lg font-extrabold uppercase tracking-tight text-foreground group-hover:text-accent">
              {p.title}
            </span>
            <span className="block truncate text-xs text-foreground-subtle">{p.category}</span>
          </span>
        </>
      )}
      preview={(p) =>
        p.video ? (
          <video key={p.id} src={p.video} poster={p.image} muted loop autoPlay playsInline className="aspect-video w-full object-cover" />
        ) : (
          <img src={p.image} alt="" className="aspect-video w-full object-cover" />
        )
      }
    />
  )
}

/** Every certificate with issuer, date and what it covers; hovering shows the certificate itself. */
export function CertificateList({ onPick, onClose }: { onPick: (c: Certificate) => void; onClose: () => void }) {
  return (
    <HoverList
      title="All certificates"
      items={CERTIFICATES_DATA}
      keyOf={(c) => c.id}
      onPick={onPick}
      onClose={onClose}
      row={(c, i) => (
        <>
          <span className="font-mono text-xs text-foreground-subtle">{pad(i + 1)}</span>
          <span className="min-w-0">
            <span className="block font-display text-lg font-extrabold uppercase leading-tight tracking-tight text-foreground group-hover:text-accent">
              {c.title}
            </span>
            <span className="mt-0.5 block text-xs text-foreground-subtle">
              {c.issuer} · <span className="font-mono uppercase">{c.date ?? c.year}</span>
            </span>
            {c.description && <span className="mt-1 line-clamp-2 block text-sm text-foreground-muted">{c.description}</span>}
          </span>
        </>
      )}
      preview={(c) => <img src={c.image} alt="" className="w-full bg-white object-contain" />}
    />
  )
}
