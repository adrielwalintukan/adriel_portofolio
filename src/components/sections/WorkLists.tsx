import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent, type ReactNode } from 'react'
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
  /** `settled` turns true once the pointer has rested on the row: heavy media waits for it */
  preview: (item: T, settled: boolean) => ReactNode
  onPick: (item: T) => void
  onClose: () => void
}) {
  const [hovered, setHovered] = useState<T | null>(null)
  // the row the pointer has rested on (set after a short delay); compared with `hovered` below
  const [restedOn, setRestedOn] = useState<T | null>(null)
  // near the top of the screen the preview would be cut off above the cursor: show it below instead
  const [below, setBelow] = useState(false)
  const dialog = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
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

  // a real modal: focus moves in on open and goes back to the button that opened it on close
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    closeBtn.current?.focus({ preventScroll: true })
    return () => opener?.focus({ preventScroll: true })
  }, [])
  const trapTab = (e: ReactKeyboardEvent) => {
    if (e.key !== 'Tab' || !dialog.current) return
    const items = dialog.current.querySelectorAll<HTMLElement>('button')
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  // video previews only load once the pointer rests on a row, not for every row a sweep passes over
  useEffect(() => {
    if (!hovered) return
    const timer = window.setTimeout(() => setRestedOn(hovered), 160)
    return () => window.clearTimeout(timer)
  }, [hovered])
  const settled = hovered !== null && restedOn === hovered

  const place = (px: number, py: number) => {
    x.set(px)
    y.set(py)
    setBelow(py < 200)
  }
  const track = (e: MouseEvent) => place(e.clientX, e.clientY)
  // keyboard focus has no cursor: show the preview beside the focused row instead
  const showFor = (item: T, e: FocusEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = r.left + r.width * 0.72
    const py = r.top + r.height / 2
    place(px, py)
    // jump, don't glide: there is no cursor path to follow, and the box must not start off-screen at 0,0
    springX.jump(px)
    springY.jump(py)
    setHovered(item)
  }

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onKeyDown={trapTab}
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        onMouseMove={fine ? track : undefined}
        onMouseLeave={() => setHovered(null)}
        className="max-h-[85svh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border bg-surface shadow-elevated"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-5 py-4">
          <p className="font-display text-xl font-black uppercase tracking-tight text-foreground">{title}</p>
          <button ref={closeBtn} onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-foreground-muted hover:bg-surface-hover hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>
        <ul>
          {items.map((item, i) => (
            <li key={keyOf(item)} className="border-b border-border last:border-b-0">
              <button
                onClick={() => onPick(item)}
                onMouseEnter={() => setHovered(item)}
                onFocus={(e) => showFor(item, e)}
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
              <div
                className={`w-72 -translate-x-1/2 overflow-hidden rounded-xl border border-border-hover bg-black shadow-elevated ${
                  below ? 'translate-y-[14%]' : '-translate-y-[112%]'
                }`}
              >
                {preview(hovered, settled)}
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
      preview={(p, settled) =>
        p.video && settled ? (
          <video key={p.id} src={p.video} poster={p.image} muted loop autoPlay playsInline className="aspect-video w-full object-cover" />
        ) : p.image ? (
          <img src={p.image} alt="" className="aspect-video w-full object-cover" />
        ) : (
          <div className="flex aspect-video flex-col justify-center gap-2 bg-surface p-5">
            <strong className="font-display text-xl text-accent">{p.title}</strong>
            <p className="text-sm leading-relaxed text-foreground-muted">{p.description}</p>
          </div>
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
