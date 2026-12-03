import { memo, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Award, FolderOpen, Monitor, X } from 'lucide-react'
import { CertificateModal, OsMonitor, ProjectGalleryModal } from '@/components/ui'
import { CertificateList, ProjectList } from './WorkLists'
import { CERTIFICATES_DATA, PROJECTS, type Certificate, type Project } from '@/lib/constants'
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
  const [listOpen, setListOpen] = useState<'projects' | 'certificates' | null>(null)
  const [certificate, setCertificate] = useState<Certificate | null>(null)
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
        enabled={interactive && (focused || touch) && !gallery && !listOpen && !certificate}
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
          {/* the same content as the OS, as plain lists: for anyone who would rather not drive a desktop */}
          {(
            [
              ['projects', 'All projects', FolderOpen, LISTED.length],
              ['certificates', 'All certificates', Award, CERTIFICATES_DATA.length],
            ] as const
          ).map(([kind, label, Icon, count]) => (
            <button
              key={kind}
              onClick={() => setListOpen(kind)}
              className="group inline-flex items-center gap-3 rounded-xl border border-border-hover bg-surface px-5 py-3.5 font-display text-lg font-extrabold uppercase tracking-wide text-foreground shadow-card transition-colors hover:border-accent hover:text-accent"
            >
              <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
              {label}
              <span className="rounded-md bg-background px-2 py-0.5 font-mono text-xs text-foreground-subtle">{count}</span>
            </button>
          ))}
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

      {listOpen === 'projects' && (
        <ProjectList
          onClose={() => setListOpen(null)}
          onPick={(p) => {
            setListOpen(null)
            setGallery(p)
          }}
        />
      )}
      {listOpen === 'certificates' && (
        <CertificateList
          onClose={() => setListOpen(null)}
          onPick={(c) => {
            setListOpen(null)
            setCertificate(c)
          }}
        />
      )}
      <CertificateModal certificate={certificate} onClose={() => setCertificate(null)} />
      <ProjectGalleryModal project={gallery} onClose={() => setGallery(null)} />
    </section>
  )
})
