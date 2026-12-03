import { PROJECTS } from './constants.ts'

/** Asks the Work section's AdrielOS to open one project's folder: `detail.id` is the project id. */
export const OS_OPEN_PROJECT_EVENT = 'os:open-project'

/** The AdrielOS folder for a project (`['Projects', title]`), or null when it is not on the desktop. */
export function folderPathOf(id: string): string[] | null {
  const project = PROJECTS.find((p) => p.id === id && !p.inDevelopment)
  return project ? ['Projects', project.title] : null
}

/** Scrolls to the Work section and has its AdrielOS open the project's folder. */
export function scrollToProject(id: string) {
  if (!folderPathOf(id)) return
  document.getElementById('projects')?.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  })
  window.dispatchEvent(new CustomEvent(OS_OPEN_PROJECT_EVENT, { detail: { id } }))
}
