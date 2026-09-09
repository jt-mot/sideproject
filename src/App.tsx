import { useEffect, useRef, type ReactNode } from "react"

/**
 * Poetry landing page.
 *
 * Everything a visitor sees is driven by the `site` config below —
 * edit these values to update your name, bio, and contact details.
 * No poems are published yet; the Work section shows a gentle
 * "coming soon" until you're ready to add them.
 */
const site = {
  name: "James Trollope",
  tagline: "Poet",
  intro:
    "Poems about the small, ordinary hours — and the light that occasionally gets in.",
  bio: [
    "James Trollope writes poetry drawn from everyday life: the pause between conversations, weather over the garden, the quiet arithmetic of memory. His work looks for the extraordinary hidden inside the familiar.",
    "He lives and writes in [your city], where he has been shaping poems for [number] years. His writing has been influenced by walking, by long silences, and by the poets he keeps returning to.",
    "This is a home for that work — a place for it to gather before it goes out into the world.",
  ],
  email: "james.trollope@gmail.com",
  footerNote: "Work in progress — new poems on the way.",
}

/** A small typographic divider: hairline — diamond — hairline. */
function Ornament({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-4 text-accent-400 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-16 bg-current opacity-50" />
      <span className="text-xs rotate-45 select-none">◆</span>
      <span className="h-px w-16 bg-current opacity-50" />
    </div>
  )
}

/** Fades its children up into view once, respecting reduced-motion. */
function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible")
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  )
}

function Nav() {
  return (
    <nav className="fixed top-0 inset-x-0 z-10 backdrop-blur-sm bg-paper-50/80 border-b border-paper-200/70">
      <div className="mx-auto max-w-3xl px-6 h-16 flex items-center justify-between">
        <a
          href="#top"
          className="font-display text-lg font-medium tracking-wide text-ink-800 hover:text-accent-600 transition-colors"
        >
          {site.name}
        </a>
        <div className="flex items-center gap-7 font-sans text-[0.7rem] uppercase tracking-[0.22em] text-ink-500">
          <a href="#about" className="hover:text-accent-600 transition-colors">
            About
          </a>
          <a href="#work" className="hover:text-accent-600 transition-colors">
            Work
          </a>
          <a href="#contact" className="hover:text-accent-600 transition-colors">
            Contact
          </a>
        </div>
      </div>
    </nav>
  )
}

function Hero() {
  return (
    <header
      id="top"
      className="min-h-screen flex flex-col justify-center items-center text-center px-6 pt-16"
    >
      <div className="mx-auto max-w-2xl w-full">
        <p className="eyebrow mb-8">{site.tagline}</p>
        <h1 className="font-display font-medium text-6xl sm:text-7xl md:text-8xl leading-[0.95] tracking-tight text-ink-900">
          {site.name}
        </h1>
        <Ornament className="my-10" />
        <p className="font-serif text-xl sm:text-2xl leading-relaxed text-ink-500 italic max-w-xl mx-auto">
          {site.intro}
        </p>
        <a
          href="#about"
          className="inline-flex flex-col items-center gap-2 mt-16 font-sans text-[0.7rem] uppercase tracking-[0.22em] text-ink-400 hover:text-accent-600 transition-colors group"
        >
          Read more
          <span className="text-base transition-transform group-hover:translate-y-1">
            ↓
          </span>
        </a>
      </div>
    </header>
  )
}

function About() {
  return (
    <section id="about" className="px-6 py-28 sm:py-36">
      <div className="mx-auto max-w-2xl">
        <Reveal>
          <p className="eyebrow mb-10">About</p>
          <div className="space-y-6">
            {site.bio.map((paragraph, i) => (
              <p
                key={i}
                className={`font-serif text-lg sm:text-xl leading-[1.75] text-ink-600 ${
                  i === 0 ? "dropcap" : ""
                }`}
              >
                {paragraph}
              </p>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Work() {
  return (
    <section id="work" className="px-6 py-28 sm:py-36 bg-paper-100 border-y border-paper-200">
      <div className="mx-auto max-w-2xl text-center">
        <Reveal>
          <p className="eyebrow mb-8">Selected Work</p>
          <p className="font-display font-medium text-4xl sm:text-5xl italic text-ink-800 leading-tight">
            Coming soon
          </p>
          <Ornament className="my-9" />
          <p className="font-serif text-lg sm:text-xl leading-relaxed text-ink-500 max-w-md mx-auto">
            Poems are being gathered and shaped. Please check back — or get in
            touch below to hear when the first are published.
          </p>
        </Reveal>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" className="px-6 py-28 sm:py-36">
      <div className="mx-auto max-w-2xl text-center">
        <Reveal>
          <p className="eyebrow mb-10">Contact</p>
          <p className="font-serif text-lg sm:text-xl leading-relaxed text-ink-600 max-w-xl mx-auto">
            For readings, correspondence, or word of when the work goes out —
          </p>
          <a
            href={`mailto:${site.email}`}
            className="inline-block mt-7 font-display font-medium text-2xl sm:text-3xl text-accent-600 hover:text-accent-500 border-b border-accent-400/40 hover:border-accent-500 transition-colors break-all"
          >
            {site.email}
          </a>
        </Reveal>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="px-6 py-12 border-t border-paper-200">
      <div className="mx-auto max-w-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-center">
        <p className="font-display font-medium text-ink-800">{site.name}</p>
        <p className="font-sans text-xs uppercase tracking-[0.18em] text-ink-400">
          {site.footerNote}
        </p>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <div className="min-h-screen">
      <Nav />
      <main>
        <Hero />
        <About />
        <Work />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
