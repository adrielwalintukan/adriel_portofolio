/** The desktop's icons, in order. Room.tsx paints the same set on the monitor when seen from the room. */
export type DesktopIconId = 'explorer' | 'photos' | 'projects' | 'github' | 'about' | 'terminal' | 'bin'
export const DESKTOP_ICONS: { id: DesktopIconId; label: string }[] = [
  { id: 'explorer', label: 'File Explorer' },
  { id: 'photos', label: 'Photos' },
  { id: 'projects', label: 'Projects' },
  { id: 'github', label: 'GitHub' },
  { id: 'about', label: 'about-me.txt' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'bin', label: 'Recycle Bin' },
]
