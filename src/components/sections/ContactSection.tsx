import { memo } from 'react'
import { ContactForm } from '@/components/ui'
import { CONTACT_INFO, SOCIAL_LINKS } from '@/lib/constants'

/** Closing block: contact details and the form. */
export const ContactSection = memo(function ContactSection() {
  return (
    <section id="contact" className="section-fx relative bg-background">
      <span aria-hidden="true" className="section-glow" />
      {/* Contact details + form */}
      <div id="contact-form" className="section-container grid scroll-mt-24 gap-12 py-24 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-accent-strong">Get in touch</p>
          <h3 className="font-display text-6xl font-black uppercase leading-[0.9] tracking-tight text-foreground sm:text-7xl">
            Say hello
          </h3>
          <a
            href={`mailto:${CONTACT_INFO.email}`}
            className="mt-8 block break-all text-xl font-medium text-foreground underline-offset-4 hover:text-accent hover:underline sm:text-2xl"
          >
            {CONTACT_INFO.email}
          </a>
          <p className="mt-3 flex items-center gap-2 text-sm text-foreground-muted">
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            {CONTACT_INFO.availability}
          </p>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
            {SOCIAL_LINKS.filter((s) => s.name !== 'Email').map((s) => (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noreferrer" className="text-lg text-foreground hover:text-accent">
                  {s.name} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  )
})
