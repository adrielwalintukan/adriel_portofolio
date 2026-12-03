import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { CONTACT_INFO, PROJECTS, SELECTED_PROJECT_IDS, SKILLS_DATA, SOCIAL_LINKS } from '../../../lib/constants.ts'
import type { AppProps } from '../ctx'

type Line = { id: number; kind: 'in' | 'out' | 'ai' | 'err'; text: string }
type Turn = { role: 'user' | 'model'; text: string }

const SUGGESTIONS = ['What has he built with AI?', 'Is he open to internships?', 'Apa saja tech stack-nya?']
const HELP = `Ask anything about Adriel in plain words (English or Indonesian), or type a command:
  projects   featured work
  skills     tech stack
  contact    how to reach him
  clear      clear the screen
  exit       close this window`

const COMMANDS: Record<string, () => string> = {
  help: () => HELP,
  projects: () =>
    SELECTED_PROJECT_IDS.map((id) => PROJECTS.find((p) => p.id === id))
      .filter((p) => !!p)
      .map((p, i) => `  0${i + 1}  ${p.title}  [${p.category}]`)
      .join('\n') + '\n  Every project, with its demo, is in the Projects folder.',
  skills: () => SKILLS_DATA.map((g) => `  ${g.category}: ${g.skills.map((s) => s.name).join(', ')}`).join('\n'),
  contact: () =>
    [`  Email     ${CONTACT_INFO.email}`, ...SOCIAL_LINKS.filter((s) => s.name !== 'Email').map((s) => `  ${s.name.padEnd(9)} ${s.url}`)].join('\n'),
}

const ERRORS: Record<string, string> = {
  rate_limited: 'Too many questions in a short time. Try again in a few minutes.',
  not_configured: `The AI is offline right now. Commands still work, or email ${CONTACT_INFO.email}.`,
}

let nextId = 0
const line = (kind: Line['kind'], text: string): Line => ({ id: nextId++, kind, text })
const COLOR: Record<Line['kind'], string> = { in: '#eef2f3', out: '#a7b0bd', ai: '#dbe5ea', err: '#e08a7a' }

/** Reveals an AI answer a few characters at a time; instant for reduced motion. */
function Typed({ text, onTick }: { text: string; onTick: () => void }) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(reduce ? text.length : 0)
  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => {
      setShown((n) => {
        if (n >= text.length) clearInterval(id)
        return Math.min(text.length, n + 3)
      })
      onTick()
    }, 16)
    return () => clearInterval(id)
  }, [text, reduce, onTick])
  return <>{text.slice(0, shown)}</>
}

/**
 * Ask Adriel, as an AdrielOS app: local commands plus free questions answered by /api/ask
 * (Gemini, grounded in the portfolio data).
 */
export function AskApp({ win, ctx }: AppProps) {
  const [lines, setLines] = useState<Line[]>(() => [
    line('out', "Hi! I'm an AI that knows Adriel's portfolio. Ask about his projects, skills or availability."),
    line('out', 'Type help for commands.'),
  ])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const history = useRef<Turn[]>([])
  const logRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  // scroll the log box and focus without scrolling: anything else would move the page around the monitor
  const scrollDown = useCallback(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [])
  const focusInput = () => inputRef.current?.focus({ preventScroll: true })

  useEffect(focusInput, [])
  useEffect(scrollDown, [lines, busy, scrollDown])

  async function run(raw: string) {
    const text = raw.trim()
    if (!text || busy) return
    setInput('')
    const cmd = text.toLowerCase()
    if (cmd === 'clear') return setLines([])
    if (cmd === 'exit') return ctx.close(win.id)
    setLines((l) => [...l, line('in', text)])
    if (COMMANDS[cmd]) return setLines((l) => [...l, line('out', COMMANDS[cmd]())])

    setBusy(true)
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text.slice(0, 500), history: history.current }),
      })
      const data = (await res.json().catch(() => ({}))) as { answer?: string; error?: string }
      if (!res.ok || !data.answer) throw new Error(data.error ?? 'failed')
      history.current = [...history.current, { role: 'user' as const, text }, { role: 'model' as const, text: data.answer }].slice(-6)
      setLines((l) => [...l, line('ai', data.answer!)])
    } catch (e) {
      const code = e instanceof Error ? e.message : ''
      setLines((l) => [...l, line('err', ERRORS[code] ?? `Something went wrong. Try again, or email ${CONTACT_INFO.email}.`)])
    } finally {
      setBusy(false)
      focusInput()
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    run(input)
  }

  return (
    <div className="flex h-full flex-col bg-[#070c14] font-mono text-[12px] leading-5" onClick={focusInput}>
      <div className="flex items-center gap-2 border-b border-white/10 bg-[#0b1220] px-3 py-1.5 text-[10px] uppercase tracking-widest text-[#8fa0ad]">
        <Sparkles className="h-3.5 w-3.5 text-[#7fd6b8]" aria-hidden="true" />
        <span>
          <span className="text-[#3fb0b7]">adriel</span>@portfolio:~
        </span>
      </div>

      <div ref={logRef} aria-live="polite" className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-3 py-3">
        {lines.map((l) => (
          <p key={l.id} className="whitespace-pre-wrap break-words" style={{ color: COLOR[l.kind] }}>
            {l.kind === 'in' && <span className="text-[#3fb0b7]">&gt; </span>}
            {l.kind === 'ai' ? <Typed text={l.text} onTick={scrollDown} /> : l.text}
          </p>
        ))}
        {busy && (
          <p className="text-[#8fa0ad]">
            thinking<span className="animate-pulse">_</span>
          </p>
        )}
        {lines.length <= 2 && !busy && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => run(s)}
                className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] text-[#a7b0bd] transition-colors hover:border-[#3fb0b7] hover:text-white"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="flex shrink-0 items-center gap-2 border-t border-white/10 px-3 py-2">
        <span className="text-[#3fb0b7]" aria-hidden="true">
          &gt;
        </span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          aria-label="Ask a question or type a command"
          autoComplete="off"
          spellCheck={false}
          placeholder={busy ? 'thinking…' : 'ask something, or type help'}
          // readOnly, not disabled: a disabled input drops focus, and the visitor would have to click back in
          readOnly={busy}
          className="min-w-0 flex-1 bg-transparent text-[#eef2f3] caret-[#3fb0b7] outline-none placeholder:text-[#5f7186]"
        />
      </form>
    </div>
  )
}
