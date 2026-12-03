import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

// AdrielOS is laid out at a fixed 960 x 532; the frame scales that stage to whatever width it gets
const STAGE = { w: 960, h: 532 }

/** A slim monitor (bezel, neck, base) whose screen shows `children` at AdrielOS's native size, scaled to fit. */
export function OsMonitor({ children, className }: { children: ReactNode; className?: string }) {
  const screen = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState<number | null>(null)

  useEffect(() => {
    const el = screen.current
    if (!el) return
    const fit = () => setScale(el.clientWidth / STAGE.w)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div className={cn('mx-auto w-full', className)}>
      <div className="rounded-[clamp(12px,2vw,22px)] bg-ink p-[clamp(6px,1.1vw,14px)] shadow-elevated ring-1 ring-black/10">
        <div
          ref={screen}
          className="relative aspect-[960/532] overflow-hidden rounded-[clamp(6px,0.9vw,10px)] bg-[#030508]"
        >
          {/* rendered once measured, so the stage never flashes at full size */}
          {scale !== null && (
            <div
              className="absolute left-0 top-0"
              style={{ width: STAGE.w, height: STAGE.h, transform: `scale(${scale})`, transformOrigin: 'top left' }}
            >
              {children}
            </div>
          )}
          {/* faint glass sheen across the top of the panel */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/[0.05] to-transparent" />
        </div>
      </div>
      <div aria-hidden="true" className="mx-auto h-[clamp(18px,3vw,40px)] w-[14%] bg-gradient-to-b from-ink to-[#1d2740]" />
      <div aria-hidden="true" className="mx-auto h-[clamp(5px,0.7vw,9px)] w-[34%] rounded-full bg-ink shadow-card" />
    </div>
  )
}
