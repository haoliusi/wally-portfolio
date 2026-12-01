import { CoLeadGap } from '../modes/CoLead'
import { blocks } from './content'
import './page.css'

/**
 * Placeholder home page, as in Figma: no text, just grey blocks (840 × 656).
 * Blocks are found by `data-section`; Co-Lead gaps by `data-gap`.
 */
export function Page({ dim }: { dim: boolean }) {
  return (
    <main className="page" data-dim={dim ? '' : undefined}>
      <section className="hero" data-section="hero" aria-label={blocks.hero} />

      <CoLeadGap id="about" />
      <section className="block" data-section="about" aria-label={blocks.about} />

      <CoLeadGap id="work" />
      <div className="work" data-section="work">
        {blocks.work.map((label, i) => (
          <section key={i} className="block" data-section={`work-${i + 1}`} aria-label={label} />
        ))}
      </div>

      <CoLeadGap id="contact" />
      <section className="block" data-section="contact" aria-label={blocks.contact} />

      <CoLeadGap id="end" />
    </main>
  )
}
