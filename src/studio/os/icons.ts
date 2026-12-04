import { AREA } from './windows.ts'

/** The desktop's icons, in order. Room.tsx paints the same set on the monitor when seen from the room. */
export type DesktopIconId = 'explorer' | 'photos' | 'projects' | 'certificates' | 'github' | 'ask' | 'about' | 'terminal' | 'bin'
export const DESKTOP_ICONS: { id: DesktopIconId; label: string }[] = [
  { id: 'explorer', label: 'File Explorer' },
  { id: 'photos', label: 'Photos' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'github', label: 'GitHub' },
  { id: 'ask', label: 'Ask Adriel' },
  { id: 'about', label: 'about-me.txt' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'bin', label: 'Recycle Bin' },
]

/** An icon's footprint on the 960 x 492 desktop, and where each one starts: two columns from the top left. */
export const ICON_BOX = { w: 86, h: 80 }
export const iconHome = (i: number) => ({ x: 12 + (i % 2) * (ICON_BOX.w + 4), y: 12 + Math.floor(i / 2) * (ICON_BOX.h + 4) })

/** Keeps a dragged icon fully on the desktop (above the taskbar). */
export function clampIcon(x: number, y: number) {
  return {
    x: Math.round(Math.min(Math.max(0, x), AREA.w - ICON_BOX.w)),
    y: Math.round(Math.min(Math.max(0, y), AREA.h - ICON_BOX.h)),
  }
}

/** The desktop clock widget's three lines, in the given time zone: FRIDAY / 04 DECEMBER, 2026. / 00:05 */
export function deskClock(now: Date, timeZone: string) {
  const part = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone, ...opts }).format(now)
  return {
    day: part({ weekday: 'long' }).toUpperCase(),
    date: `${part({ day: '2-digit' })} ${part({ month: 'long' }).toUpperCase()}, ${part({ year: 'numeric' })}.`,
    time: part({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
  }
}

/** Whether a pointer has moved far enough (in screen pixels) to be a drag rather than a click or tap. */
export const isDrag = (dx: number, dy: number, touch: boolean) => Math.hypot(dx, dy) >= (touch ? 10 : 5)
