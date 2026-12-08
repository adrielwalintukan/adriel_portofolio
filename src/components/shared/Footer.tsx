import { memo } from 'react'
import { ArrowUp } from 'lucide-react'

const FOOTER_LINKS = [
  { label: 'Home', href: '#hero' },
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#projects' },
  { label: 'Contact', href: '#contact' },
]

/**
 * Footer — page links, back to top and the name set edge to edge. Contact details live in the Contact
 * section just above, so they are not repeated here.
 */
export const Footer = memo(function Footer() {
  return (
    <footer className="overflow-hidden bg-ink text-paper [--focus-ring:var(--color-paper)]">
      <div className="section-container flex flex-wrap items-center justify-between gap-6 pt-14 sm:pt-16">
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-display text-2xl font-extrabold uppercase tracking-wide underline-offset-4 hover:underline"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="group flex items-center gap-2 font-display text-2xl font-extrabold uppercase tracking-wide"
        >
          Back to top
          <ArrowUp className="h-5 w-5 transition-transform group-hover:-translate-y-1" />
        </button>
      </div>

      <p
        aria-hidden="true"
        className="mt-8 whitespace-nowrap text-center font-display text-[12vw] font-black uppercase leading-[0.8] tracking-tight"
      >
        Adriel Walintukan
      </p>

      {/* bottom padding keeps this line clear of the floating Ask Adriel button */}
      <div className="section-container flex flex-wrap justify-between gap-x-4 gap-y-1 pb-24 pt-5 font-mono text-xs uppercase sm:pb-20">
        <span>&copy; {new Date().getFullYear()} Adriel Walintukan</span>
        <span>Built with React &amp; Framer Motion</span>
      </div>
    </footer>
  )
})
