import { ChevronDown } from 'lucide-react'
import { Doodle } from '@/components/landing/Doodles'
import { Reveal } from '@/components/ui/reveal'

const FAQS = [
  { q: 'Who can join REBUILT?', a: 'Any student with a college email can register. Club leads get extra tools for the clubs they run.' },
  { q: 'Do I need to be in a club to post an idea?', a: 'No. Anyone signed in can post an idea, comment and vote. Linking it to a club just sends it to the right people.' },
  { q: 'Who decides when an idea is approved?', a: 'Club leads and the club’s core team change an idea’s status. Authors can edit their idea but not approve it themselves.' },
  { q: 'Who can see my posts?', a: 'Ideas, projects, experiences and discussions are visible to the community. Your bookmarks, applications and notifications are private to you.' },
]

export function FaqSection() {
  return (
    <section id="faq" className="relative mx-auto flex max-w-[860px] flex-col gap-6 px-4 py-16 sm:px-6 lg:py-[72px]">
      <Doodle name="rocket" size={50} style={{ left: -64, top: 140 }} rotate={-20} delay="2s" />
      <Reveal>
        <h2 className="m-0 flex items-center justify-center gap-3 text-center text-3xl font-extrabold leading-tight text-[#FFF8EC] sm:text-4xl">
          <svg className="landing-bob" aria-hidden="true" width="40" height="36" viewBox="0 0 40 36">
            <path d="M6 2 H34 A4 4 0 0 1 38 6 V22 A4 4 0 0 1 34 26 H16 L8 33 V26 H6 A4 4 0 0 1 2 22 V6 A4 4 0 0 1 6 2Z" fill="#FFD34E" />
            <text x="20" y="21" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="17" fontWeight="800" fill="#141008">
              ?
            </text>
          </svg>
          Questions students ask
        </h2>
      </Reveal>
      <div className="flex flex-col gap-2.5">
        {FAQS.map((f, idx) => (
          <Reveal key={f.q} delayMs={idx * 65}>
            <details className="landing-faq rounded-xl border border-[#B98248]/30 bg-[#211713] transition-colors hover:border-[#FFD34E]/45">
              <summary className="flex min-h-14 items-center justify-between gap-4 px-5 text-base font-semibold text-[#FFF8EC]">
                {f.q}
                <ChevronDown className="landing-chev h-[18px] w-[18px] flex-none text-[#FFD34E] transition-transform" />
              </summary>
              <p className="m-0 px-5 pb-[18px] text-[15px] leading-relaxed text-[#C8BFB4]">{f.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
