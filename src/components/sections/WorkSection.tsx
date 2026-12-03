import { memo, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, List, Monitor, X } from 'lucide-react'
import { OsMonitor, ProjectGalleryModal } from '@/components/ui'
import { CERTIFICATES_DATA, PROJECTS, type Project } from '@/lib/constants'
import { OS_OPEN_PROJECT_EVENT, folderPathOf } from '@/lib/scrollToProject'
import { useDeviceDetect, useInView } from '@/hooks'
import { Desktop, type Intent } from '@/studio/os/Desktop'
import { PowerScreen } from '@/studio/os/PowerScreen'
import { Logo } from '@/studio/os/Taskbar'

const LISTED = PROJECTS.filter((p) => !p.inDevelopment)
const BOOT_MS = 800

/** The few seconds of AdrielOS logo between the monitor arriving and the desktop appearing. */
function BootScreen() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#030508]">
      <Logo size={44} />
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#dbe5ea]">AdrielOS</p>
      <div className="h-1 w-40 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-full origin-left animate-[boot_0.8s_ease-out_forwards] bg-[#3fb0b7]" />
      </div>
    </div>
  )
}

/** The plain fallback for anyone who would rather not drive an OS: every project, one click to its gallery. */
function ProjectList({ onPick, onClose }: { onPick: (p: Project) => void; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="All projects"
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85svh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface shadow-elevated"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-border bg-surface px-5 py-4">
          <p className="font-display text-xl font-black uppercase tracking-tight text-foreground">All projects</p>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-foreground-muted hover:bg-surface-hover hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>
        <ul>
          {LISTED.map((p, i) => (
            <li key={p.id} className="border-b border-border last:border-b-0">
              <button
                onClick={() => onPick(p)}
                className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-surface-hover"
              >
                <span className="font-mono text-xs text-foreground-subtle">{String(i + 1).padStart(2, '0')}</span>
                <span className="min-w-0">
                  <span className="block truncate font-display text-lg font-extrabold uppercase tracking-tight text-foreground group-hover:text-accent">
                    {p.title}
                  </span>
                  <span className="block truncate text-xs text-foreground-subtle">{p.category}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-foreground-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>,
    document.body
  )
}

/**
 * Work — the portfolio's projects, certificates and GitHub live inside AdrielOS on a monitor that tilts
 * up into place as it scrolls in, boots, and opens on the Projects folder. Phones get a preview and a
 * full-screen OS.
 */
export const WorkSection = memo(function WorkSection() {
  const reduceMotion = useReducedMotion()
  const { isMobile } = useDeviceDetect()
  const [bootRef, seen] = useInView<HTMLDivElement>({ threshold: 0.35, triggerOnce: true })
  const [booted, setBooted] = useState(false)
  const [power, setPower] = useState(true)
  const [focused, setFocused] = useState(false)
  const [intent, setIntent] = useState<Intent>(null)
  const [gallery, setGallery] = useState<Project | null>(null)
  const [listOpen, setListOpen] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const monitorRef = useRef<HTMLDivElement>(null)
  // touch mode follows the pointer, not the width: tablets and touch laptops need single-tap icons too
  const [coarse, setCoarse] = useState(false)
  useEffect(() => {
    const mq = matchMedia('(pointer: coarse)')
    const sync = () => setCoarse(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const tiltRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: tiltRef, offset: ['start end', 'center center'] })
  const rotateX = useTransform(scrollYProgress, [0, 1], [18, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1])
  const y = useTransform(scrollYProgress, [0, 1], [60, 0])

  // the desktop appears after a short boot, once the monitor is properly in view
  useEffect(() => {
    if (!seen || booted) return
    const timer = window.setTimeout(() => setBooted(true), reduceMotion ? 0 : BOOT_MS)
    return () => window.clearTimeout(timer)
  }, [seen, booted, reduceMotion])

  // OS shortcuts (arrows, Enter, Esc) only while the visitor is working inside the monitor
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!monitorRef.current?.contains(e.target as Node)) setFocused(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [])

  // Experience's project links: open that project's folder (full screen on phones)
  useEffect(() => {
    const onOpen = (e: Event) => {
      const path = folderPathOf((e as CustomEvent<{ id: string }>).detail.id)
      if (!path) return
      setPower(true)
      setBooted(true)
      setIntent({ id: Date.now(), project: path[1] })
      if (isMobile) setFullscreen(true)
    }
    window.addEventListener(OS_OPEN_PROJECT_EVENT, onOpen)
    return () => window.removeEventListener(OS_OPEN_PROJECT_EVENT, onOpen)
  }, [isMobile])

  // the page behind the full-screen OS must not scroll
  useEffect(() => {
    if (!fullscreen) return
    const els = [document.documentElement, document.body]
    const prev = els.map((el) => el.style.overflow)
    els.forEach((el) => (el.style.overflow = 'hidden'))
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !gallery && setFullscreen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      els.forEach((el, i) => (el.style.overflow = prev[i]))
      window.removeEventListener('keydown', onKey)
    }
  }, [fullscreen, gallery])

  const openGallery = (id: string) => setGallery(PROJECTS.find((p) => p.id === id) ?? null)
  const screen = (interactive: boolean, touch: boolean) =>
    !booted ? (
      <BootScreen />
    ) : power ? (
      <Desktop
        openProjects
        enabled={interactive && (focused || touch) && !gallery && !listOpen}
        touch={touch}
        paused={Boolean(gallery) || !interactive}
        intent={interactive ? intent : null}
        onDetails={openGallery}
        onShutdown={() => setPower(false)}
      />
    ) : (
      <PowerScreen enabled={interactive && focused} touch={touch} onOn={() => setPower(true)} onExit={() => {}} />
    )

  const tilt = reduceMotion ? undefined : { rotateX, scale, y }

  return (
    <section id="projects" className="section-fx relative bg-background py-16 sm:py-20 md:py-28">
      <span aria-hidden="true" className="section-glow" />
      <div className="section-container">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6 md:mb-10">
          <div>
            <p className="mb-4 font-mono text-xs uppercase tracking-widest text-accent-strong">Selected work</p>
            <h2 className="font-display text-[clamp(2.75rem,6vw,6rem)] font-black uppercase leading-[0.85] tracking-tight text-ink">
              Built, shipped,
              <br />
              <span className="text-paper-dim">and running.</span>
            </h2>
          </div>
          <div className="max-w-xs text-sm text-paper-fg-muted sm:text-base">
            <p className="font-mono text-xs uppercase tracking-widest text-foreground">
              {LISTED.length} projects · {CERTIFICATES_DATA.length} certificates
            </p>
            <p className="mt-2">
              {isMobile ? 'Open the desktop, browse the folders, play the demos.' : 'Double-click an icon, open a folder, play a demo.'}
            </p>
          </div>
        </div>

        <div ref={bootRef} className="[perspective:1600px]">
          <motion.div ref={tiltRef} style={tilt} className="origin-bottom">
            <div
              ref={monitorRef}
              tabIndex={-1}
              onPointerDownCapture={() => setFocused(true)}
              onFocusCapture={() => setFocused(true)}
              onBlurCapture={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
              }}
              className="outline-none"
            >
              {/* the whole monitor fits on screen: capped by the viewport height as well as the width */}
              <OsMonitor className="max-w-[min(1120px,calc((100svh-150px)*1.65))]">
                {isMobile ? <div className="pointer-events-none h-full w-full">{screen(false, true)}</div> : screen(true, coarse)}
              </OsMonitor>
            </div>
          </motion.div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {isMobile && (
            <button
              onClick={() => setFullscreen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-3 font-display text-base font-extrabold uppercase tracking-wide text-paper transition-colors hover:bg-accent"
            >
              <Monitor className="h-4 w-4" /> Open AdrielOS
            </button>
          )}
          <button
            onClick={() => setListOpen(true)}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-paper-fg-muted underline-offset-4 transition-colors hover:text-accent hover:underline"
          >
            <List className="h-4 w-4" /> See all projects as a list
          </button>
        </div>
      </div>

      {/* portalled: an ancestor's containing block would otherwise clip a fixed overlay */}
      {isMobile && fullscreen && createPortal(
        <div className="fixed inset-0 z-[120] flex flex-col bg-ink" data-lenis-prevent>
          <div className="flex items-center justify-between px-4 py-3">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-paper">
              <Logo size={16} /> AdrielOS
            </p>
            <button onClick={() => setFullscreen(false)} aria-label="Close AdrielOS" className="rounded-full p-2 text-paper hover:bg-white/10">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-2 pb-4">
            <OsMonitor className="max-w-[calc((100svh-130px)*1.8045)]">{screen(true, true)}</OsMonitor>
            <p className="font-mono text-[10px] uppercase tracking-widest text-paper/60 landscape:hidden">
              Rotate your phone for a bigger view
            </p>
          </div>
        </div>,
        document.body
      )}

      {listOpen && (
        <ProjectList
          onClose={() => setListOpen(false)}
          onPick={(p) => {
            setListOpen(false)
            setGallery(p)
          }}
        />
      )}
      <ProjectGalleryModal project={gallery} onClose={() => setGallery(null)} />
    </section>
  )
})
