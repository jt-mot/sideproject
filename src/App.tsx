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

function Nav() {
  return (
    <nav className="fixed top-0 inset-x-0 z-10 backdrop-blur-sm bg-paper-50/80 border-b border-paper-200">
      <div className="mx-auto max-w-3xl px-6 h-16 flex items-center justify-between">
        <a
          href="#top"
          className="font-serif text-lg tracking-wide text-ink-800 hover:text-accent-600 transition-colors"
        >
          {site.name}
        </a>
        <div className="flex items-center gap-6 text-sm font-sans text-ink-500">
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
      className="min-h-screen flex flex-col justify-center px-6 pt-16"
    >
      <div className="mx-auto max-w-3xl w-full">
        <p className="font-sans text-sm uppercase tracking-[0.3em] text-accent-500 mb-6">
          {site.tagline}
        </p>
        <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl leading-[1.05] text-ink-900">
          {site.name}
        </h1>
        <p className="mt-8 font-serif text-xl sm:text-2xl leading-relaxed text-ink-500 max-w-2xl italic">
          {site.intro}
        </p>
        <a
          href="#about"
          className="inline-flex items-center gap-2 mt-12 font-sans text-sm text-ink-600 hover:text-accent-600 transition-colors group"
        >
          Read more
          <span className="transition-transform group-hover:translate-y-0.5">
            ↓
          </span>
        </a>
      </div>
    </header>
  )
}

function Divider() {
  return (
    <div className="mx-auto max-w-3xl px-6">
      <div className="h-px bg-paper-300" />
    </div>
  )
}

function About() {
  return (
    <section id="about" className="px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-3xl">
        <h2 className="font-sans text-xs uppercase tracking-[0.3em] text-accent-500 mb-10">
          About
        </h2>
        <div className="space-y-6">
          {site.bio.map((paragraph, i) => (
            <p
              key={i}
              className="font-serif text-lg sm:text-xl leading-relaxed text-ink-600"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  )
}

function Work() {
  return (
    <section id="work" className="px-6 py-24 sm:py-32 bg-paper-100">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="font-sans text-xs uppercase tracking-[0.3em] text-accent-500 mb-8">
          Selected Work
        </h2>
        <p className="font-serif text-2xl sm:text-3xl italic text-ink-500 leading-relaxed">
          Coming soon.
        </p>
        <p className="mt-6 font-serif text-lg text-ink-400 max-w-md mx-auto">
          Poems are being gathered and shaped. Please check back — or get in
          touch below to hear when the first are published.
        </p>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" className="px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-3xl">
        <h2 className="font-sans text-xs uppercase tracking-[0.3em] text-accent-500 mb-10">
          Contact
        </h2>
        <p className="font-serif text-lg sm:text-xl leading-relaxed text-ink-600 max-w-2xl">
          For readings, correspondence, or word of when the work goes out —
        </p>
        <a
          href={`mailto:${site.email}`}
          className="inline-block mt-6 font-serif text-2xl sm:text-3xl text-accent-600 hover:text-accent-500 border-b border-accent-400/40 hover:border-accent-500 transition-colors break-all"
        >
          {site.email}
        </a>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="px-6 py-12 border-t border-paper-200">
      <div className="mx-auto max-w-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="font-serif text-ink-800">{site.name}</p>
        <p className="font-sans text-sm text-ink-400 italic">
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
        <Divider />
        <About />
        <Work />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
