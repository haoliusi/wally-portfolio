import { CoLeadGap } from '../modes/CoLead'
import { content } from './content'
import './page.css'

/** Placeholder home page. Blocks are found by `data-section`; Co-Lead gaps by `data-gap`. */
export function Page({ dim }: { dim: boolean }) {
  const { hero, about, work, contact } = content
  return (
    <main className="page" data-dim={dim ? '' : undefined}>
      <section className="hero" data-section="hero" aria-label={hero.name}>
        <div className="hero-in">
          <h1 className="hero-name">{hero.name}</h1>
          <p className="hero-sub">{hero.role}</p>
          <p className="hero-sub">{hero.now}</p>
        </div>
      </section>

      <CoLeadGap id="about" />
      <section className="card about" data-section="about" aria-labelledby="h-about">
        <h2 id="h-about" className="card-title">
          {about.title}
        </h2>
        <p className="card-body">{about.body}</p>
      </section>

      <CoLeadGap id="work" />
      <section className="work" data-section="work" aria-labelledby="h-work">
        <h2 id="h-work" className="work-title">
          {work.title}
        </h2>
        {work.items.map((w) => (
          <a key={w.id} href="#" className="card work-card" data-section={w.id} onClick={(e) => e.preventDefault()}>
            <span className="card-title">{w.title}</span>
          </a>
        ))}
      </section>

      <CoLeadGap id="contact" />
      <section className="card contact" data-section="contact" aria-labelledby="h-contact">
        <h2 id="h-contact" className="card-title">
          {contact.title}
        </h2>
        <p className="contact-links">
          {contact.links.map((l) => (
            <a key={l} href="#" onClick={(e) => e.preventDefault()}>
              {l}
            </a>
          ))}
        </p>
      </section>

      <CoLeadGap id="end" />
    </main>
  )
}
