# AdrielOS on the Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Projects, Certificates and GitHub Activity sections with one "Work" section: a CSS monitor running the existing AdrielOS desktop, plus a new GitHub app inside the OS.

**Architecture:** The studio's `Desktop` (`src/studio/os/Desktop.tsx`, fixed 960 x 532 layout) becomes reusable through optional props and is mounted in a scaled CSS monitor frame on the landing page. A new Vercel function returns GitHub profile + repos; the OS GitHub app combines it with the existing contributions endpoint. Pure logic lives in small modules with `node --test` tests, as the repo already does.

**Tech Stack:** React 19, Vite 8, TypeScript, Tailwind v4 tokens (`ink`, `paper`, `accent`, `surface`, `border`…), Framer Motion, Lenis, lucide-react, Vercel functions in `api/*.ts`, tests in `scripts/*.test.mjs` (`npm test` → `node --test "scripts/*.test.mjs"`, importing `.ts` directly).

**Spec:** `docs/superpowers/specs/2026-12-03-adrielos-landing-design.md`

## Global Constraints

- No new dependencies.
- Section keeps `id="projects"` so `#projects` links (nav, footer) still work.
- Studio `/studio` keeps working with every prop it passes today.
- Imports from `src/studio/**` and `api/**` that tests load use explicit `.ts`/`.js` extensions (ESM, as in `fs.ts`).
- GitHub data: public REST API, no token, `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400`, user `adrielwalintukan`.
- `prefers-reduced-motion`: no tilt, no boot screen.
- Keyboard shortcuts of the OS only while focus is inside the monitor.
- Mobile breakpoint: `useDeviceDetect().isMobile` (width < 768).
- Copy: section label "Selected work", title "Built, shipped, and running.", link "See all projects as a list", mobile button "Open AdrielOS", portrait hint "Rotate your phone for a bigger view". (Site copy is English.)

## Review Focus

1. GitHub API down or rate-limited → the GitHub app shows a short message and an "Open on GitHub" link, never a blank window (Task 1 test: `shapeProfile` with missing fields; Task 2: error branch).
2. Arrow keys / Enter elsewhere on the page are not swallowed by the OS when focus is outside the monitor (Task 4 manual check, listed in its verify step).
3. Mouse wheel over the monitor still scrolls the page when the pointer is not over a scrollable window body (Task 4 verify step).
4. A timeline project button (Experience) opens the right folder even for titles with spaces and symbols (Task 5 test: `folderPathOf`).
5. Shutting down the OS on the landing page leaves a way back on (power button), and the page still scrolls (Task 4 verify step).

---

### Task 1: GitHub profile endpoint

**Files:**
- Create: `api/github-profile.ts`
- Test: `scripts/github-profile.test.mjs`

**Interfaces:**
- Produces:
  ```ts
  export type Repo = { name: string; description: string; language: string | null; stars: number; url: string; pushedAt: string }
  export type GitHubProfile = { login: string; name: string; avatar: string; bio: string; location: string; followers: number; following: number; publicRepos: number; url: string; repos: Repo[] }
  export function shapeProfile(user: Record<string, unknown>, repos: Record<string, unknown>[]): GitHubProfile
  export async function GET(): Promise<Response> // 200 GitHubProfile JSON, 502 { error: 'upstream' }
  ```

- [ ] **Step 1: Write the failing tests** in `scripts/github-profile.test.mjs` (import `shapeProfile` from `'../api/github-profile.ts'`):
  - `maps user fields and keeps the 6 most recently pushed non-fork repos`: user `{ login:'adrielwalintukan', name:'Adriel', avatar_url:'a.png', bio:'b', location:'Manado', followers:3, following:4, public_repos:20, html_url:'https://github.com/adrielwalintukan' }`, 8 repos with distinct `pushed_at`, one with `fork:true` → `repos.length === 6`, no fork present, `repos[0].pushedAt` is the newest, fields mapped (`stargazers_count`→`stars`, `html_url`→`url`).
  - `fills gaps with safe defaults`: user `{ login:'x' }`, repos `[]` → `name === 'x'`, `bio === ''`, `location === ''`, `followers === 0`, `url === 'https://github.com/x'`, `repos` deep-equals `[]`; a repo with `description:null` maps to `''`.
- [ ] **Step 2: Run** `npm test` — expected: the two new tests FAIL (module not found).
- [ ] **Step 3: Implement** `api/github-profile.ts`: `shapeProfile` as typed above; `GET` fetches `https://api.github.com/users/adrielwalintukan` and `.../repos?per_page=30&sort=pushed` in parallel with headers `{ 'User-Agent': 'adrielwalintukan.my.id portfolio', Accept: 'application/vnd.github+json' }`, returns 502 when either is not ok, else 200 with the cache header from Global Constraints. Follow the `json()` helper style of `api/github-activity.ts`.
- [ ] **Step 4: Run** `npm test` — expected: all pass.
- [ ] **Step 5: Commit** `feat(api): github profile and recent repos endpoint`.

### Task 2: Contribution helpers + GitHub app in AdrielOS

**Files:**
- Create: `src/lib/contributions.ts`, `src/studio/os/apps/GitHub.tsx`
- Modify: `src/studio/os/fs.ts` (AppId), `src/studio/os/windows.ts` (SIZE), `src/studio/os/icons.ts`, `src/studio/os/Desktop.tsx` (APP_ICON, ICON_ART, openIcon, render, Start menu), `src/studio/Room.tsx` (`DESK_ICON_COLORS`)
- Test: `scripts/contributions.test.mjs`, `scripts/oswindows.test.mjs`

**Interfaces:**
- Consumes: `GitHubProfile` (Task 1) via `fetch('/api/github-profile')`; `Day` and `/api/github-activity` (existing).
- Produces:
  ```ts
  // src/lib/contributions.ts — moved verbatim from GitHubActivitySection.tsx
  export type Day = { date: string; count: number; level: number }
  export function summarize(days: Day[]): { total: number; active: number; longest: number; current: number }
  export function toWeeks(days: Day[]): (Day | null)[][]
  export const LEVEL: string[] // ['bg-border','bg-accent/25','bg-accent/50','bg-accent/75','bg-accent']
  // AppId gains 'github'; DesktopIconId gains 'github' (label 'GitHub', placed after 'projects')
  export function GitHub(props: AppProps): JSX.Element
  ```

- [ ] **Step 1: Write failing tests.**
  - `scripts/contributions.test.mjs`: `summarize` on `[1,0,2,3,0,0,4]` counts (dates consecutive from `2026-01-04`, a Sunday) → `{ total:10, active:4, longest:2, current:1 }`; with the last day `0` and the one before `>0` → `current` counts the streak ending yesterday; `toWeeks` starting on a Wednesday pads 3 `null`s and every week has length ≤ 7.
  - `scripts/oswindows.test.mjs`: add `open(initial(), 'github', 'GitHub')` → window `w === 720`, `h === 440`.
- [ ] **Step 2: Run** `npm test` — expected: new tests FAIL.
- [ ] **Step 3: Implement.** Move `summarize`, `toWeeks`, `LEVEL`, `Day` into `src/lib/contributions.ts` (keep comments) and make `GitHubActivitySection.tsx` import them from there until Task 5 deletes it. Add `'github'` to `AppId`, `SIZE.github = { w: 720, h: 440 }`, the icon (`Github` from lucide, colour `#eef2f3` in `ICON_ART`, `'#eef2f3'` in Room's `DESK_ICON_COLORS`), `openIcon('github') → openApp('github', 'GitHub')`, render case, and a "GitHub" Start-menu entry replacing the current "Browser → GitHub" item. `GitHub.tsx`: browser chrome like `apps/Browser.tsx` with a read-only address `github.com/adrielwalintukan` and an "Open on GitHub" link (`target="_blank" rel="noopener noreferrer"`); body in two columns — left: avatar, name, login, bio, location, followers/following; right: 4 stats (`summarize`), the heatmap (`toWeeks` + `LEVEL`, same cell rules as the old section, horizontally scrollable, scrolled to the latest weeks), then up to 6 repo rows (name, description, language, ★ stars) linking out. Loading: skeleton blocks. Either fetch failing: one line "Couldn't load GitHub right now." plus the link. Colours: the AdrielOS palette already used in `Browser.tsx`.
- [ ] **Step 4: Run** `npm test`, `npx tsc --noEmit -p .`, `npm run lint` — expected: all pass.
- [ ] **Step 5: Verify in `/studio`:** dev server, open the computer, the GitHub icon shows on the live desktop and on the painted monitor; the app opens and shows real data.
- [ ] **Step 6: Commit** `feat(os): GitHub app with profile, repos and contributions`.

### Task 3: Make Desktop reusable

**Files:**
- Modify: `src/studio/os/Desktop.tsx`, `src/studio/data.ts`, `src/pages/StudioPage.tsx`, `src/studio/os/Window.tsx`

**Interfaces:**
- Produces:
  ```ts
  // src/studio/data.ts
  export const TERM_DATA: TermData // the object StudioPage builds today in useMemo, moved here
  // Desktop props: onExit?, onShutdown?, onMedia? become optional; termData defaults to TERM_DATA;
  // new: openProjects?: boolean — when true the first render opens Explorer at ['Projects'] titled 'Projects'
  ```

- [ ] **Step 1: Implement.** Move the term data object to `TERM_DATA` and use it in StudioPage. In Desktop: `onExit?.()` on Esc; hide nothing else; Start-menu "Shut down" calls `onShutdown?.()`; media effect calls `onMedia?.(...)`; `openProjects` seeds state with `open(initial(), 'explorer', 'Projects', { path: ['Projects'] }, touch)` via the `useState` initializer. In `Window.tsx` add `data-lenis-prevent` to the window body element so scrollable window content scrolls under Lenis.
- [ ] **Step 2: Run** `npx tsc --noEmit -p .`, `npm run lint`, `npm test` — expected: pass.
- [ ] **Step 3: Verify `/studio`** behaves as before (enter computer, Esc leaves, Shut down darkens monitors, terminal `open 1` opens a folder).
- [ ] **Step 4: Commit** `refactor(os): Desktop usable outside the studio`.

### Task 4: Work section with the monitor

**Files:**
- Create: `src/components/sections/WorkSection.tsx`, `src/components/ui/OsMonitor.tsx`
- Modify: `src/components/sections/index.ts`, `src/components/ui/index.ts`

**Interfaces:**
- Consumes: `Desktop`, `Intent` (`src/studio/os/Desktop.tsx`), `PowerScreen`, `ProjectGalleryModal`, `PROJECTS`, `CERTIFICATES_DATA`, `useDeviceDetect`.
- Produces:
  ```ts
  export function OsMonitor(props: { children: ReactNode; className?: string }): JSX.Element
  // renders the frame and a 960x532 stage scaled to its width (ResizeObserver; height = 532 * scale)
  export const WorkSection: MemoExoticComponent<() => JSX.Element> // <section id="projects">
  // added to src/lib/scrollToProject.ts in this task (Task 5 rewrites the rest of that file):
  export const OS_OPEN_PROJECT_EVENT = 'os:open-project' // CustomEvent<{ id: string }>
  ```

- [ ] **Step 1: Build `OsMonitor`.** Thin `ink` bezel (≈10 px scaled with the stage), `rounded-[18px]`, slim neck and base under it, soft `shadow-elevated`, faint top glass highlight; stage div is `960x532`, `transform: scale(s)`, `transform-origin: top left`. No ornaments beyond this.
- [ ] **Step 2: Build `WorkSection` (desktop ≥ 768).** Header: label "Selected work", title "Built, shipped, and running.", right text `{n} projects · {m} certificates` (n = non-inDevelopment projects). Monitor wrapped in a `motion.div` driven by `useScroll({ target, offset: ['start end', 'center center'] })`: `rotateX 18→0`, `scale 0.9→1`, `y 60→0`, parent `perspective: 1600px`; reduced motion → static. Boot: once `useInView(once)`, show a ~0.8 s logo screen (reuse `Logo` from `Taskbar`) then mount `<Desktop openProjects enabled={focused} touch={false} paused={Boolean(gallery)} intent={intent} onDetails={id => setGallery(project)} onShutdown={() => setPower(false)} />`; when off, render `PowerScreen` with `onOn={() => setPower(true)}` and `onExit` no-op. `focused` = focus is inside the monitor (`onFocusCapture` → true, `onBlurCapture` → false when `relatedTarget` is outside). Listen for `OS_OPEN_PROJECT_EVENT`: set `intent = { id: Date.now(), project: title }`. Under the monitor: text button "See all projects as a list" opening a simple modal (title, category, button → `ProjectGalleryModal`).
- [ ] **Step 3: Mobile (< 768).** Same frame with the desktop scaled and `pointer-events-none` as a preview, plus button "Open AdrielOS" → fixed full-screen overlay (`z-[80]`, `bg-ink`, close button top-right, `data-lenis-prevent`, body scroll locked like `AskAdrielTerminal` does), containing `OsMonitor`-style scaling to the viewport width with `touch` true; in portrait show the hint "Rotate your phone for a bigger view".
- [ ] **Step 4: Export** both components from their `index.ts`.
- [ ] **Step 5: Run** `npx tsc --noEmit -p .`, `npm run lint` — expected: pass.
- [ ] **Step 6: Commit** `feat: Work section with AdrielOS in a monitor`.

### Task 5: Page wiring and removals

**Files:**
- Modify: `src/pages/BelowFold.tsx`, `src/components/sections/index.ts`, `src/lib/constants.ts` (`NAV_LINKS`), `src/lib/scrollToProject.ts`, `src/components/sections/ContactSection.tsx`
- Delete: `src/components/sections/ProjectsSection.tsx`, `CertificatesSection.tsx`, `GitHubActivitySection.tsx` (and any export only they used)
- Test: `scripts/scrolltoproject.test.mjs`

**Interfaces:**
- Consumes: `OS_OPEN_PROJECT_EVENT` (Task 4).
- Produces:
  ```ts
  // src/lib/scrollToProject.ts
  export function folderPathOf(id: string): string[] | null // ['Projects', title] for a listed project, else null
  export function scrollToProject(id: string): void // smooth-scrolls to #projects, then dispatches OS_OPEN_PROJECT_EVENT
  ```

- [ ] **Step 1: Write failing test** `scripts/scrolltoproject.test.mjs`: `folderPathOf('carta_AI')` deep-equals `['Projects', 'Carta AI']`; an in-development id → `null`; unknown id → `null`.
- [ ] **Step 2: Run** `npm test` — expected FAIL.
- [ ] **Step 3: Implement.** `scrollToProject`: return if `folderPathOf(id)` is null; scroll `#projects` into view (respect reduced motion), then `window.dispatchEvent(new CustomEvent(OS_OPEN_PROJECT_EVENT, { detail: { id } }))`; drop `PROJECTS_EXPAND_EVENT`. WorkSection maps the event's `id` to a title with `folderPathOf`. BelowFold order: About, Work, Experience, Skills, Numbers, Contact. `NAV_LINKS`: remove Certificates. ContactSection: remove the CTA block (dimmed portrait, tilted card, its `useScroll`/`useTransform`/`ctaRef`), keep the marquee band, "Say hello" and the form. Delete the three old sections and their exports.
- [ ] **Step 4: Run** `npm test`, `npx tsc --noEmit -p .`, `npm run lint`, `npm run build` — expected: pass, prerender still writes `dist/index.html`.
- [ ] **Step 5: Commit** `feat: landing page built around AdrielOS`.

### Task 6: End-to-end check

- [ ] **Step 1: Desktop 1280 and 1920** (dev server + headless/preview): tilt-in on scroll, boot, Projects window open, README/screenshot/video/certificate/GitHub app, Start menu, Shut down then power on, gallery modal from a project, "See all projects as a list", Experience timeline button opens the right folder, wheel over the desktop scrolls the page, arrow keys outside the monitor scroll/behave normally.
- [ ] **Step 2: Mobile 390** portrait and landscape: preview, Open AdrielOS, use, close, page scroll restored.
- [ ] **Step 3: `/studio`:** unchanged behaviour plus GitHub icon.
- [ ] **Step 4: Fix** anything found, re-run `npm test && npm run lint && npm run build`, commit `fix: ...` per finding.
