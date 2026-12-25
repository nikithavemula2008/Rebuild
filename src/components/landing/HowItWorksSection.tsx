import { Check } from 'lucide-react'
import { Doodle } from '@/components/landing/Doodles'

const STEPS = [
  { status: 'Proposed', title: 'Post your idea', text: 'Describe the problem, the fix and the impact you expect.', dot: '#E7E0D6', pillBg: 'rgba(200,192,184,0.14)', pillFg: '#E7E0D6' },
  { status: 'Under Discussion', title: 'Classmates weigh in', text: 'Upvotes and comments show which ideas matter most.', dot: '#93C5FD', pillBg: '#E8F0FF', pillFg: '#1D4ED8' },
  { status: 'Under Review', title: 'Club leads review', text: 'The club or chapter checks what it would take.', dot: '#FCD34D', pillBg: '#FFF7E0', pillFg: '#92400E' },
  { status: 'Approved', title: 'Green light', text: 'The club commits to making it happen.', dot: '#FFD54F', pillBg: 'rgba(255,213,79,0.16)', pillFg: '#FFE082' },
  { status: 'Implemented', title: 'It happens', text: 'Everyone who supported it can see it done.', dot: '#6EE7B7', pillBg: '#E7F8EF', pillFg: '#047857' },
]

const ROLES = [
  { who: 'Students', title: 'Have a say and build your portfolio', points: ['Propose and upvote campus ideas', 'Join project teams that need your skills', 'Track club applications in one place'] },
  { who: 'Club leads', title: 'Run your club without spreadsheets', points: ['Shortlist, interview and select applicants', 'Move ideas from review to approved', 'See who has RSVPd to your events'] },
  { who: 'Project owners', title: 'Find the right teammates fast', points: ['List open roles and required skills', 'Accept or decline join requests', 'Mark the team full when you are ready'] },
]

const card = 'rounded-2xl border border-[#FFD54F]/16 bg-[#1A1214]'
const h2 = 'm-0 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[40px]'

export function HowItWorksSection() {
  return (
    <>
      {/* ───────── How it works ───────── */}
      <section id="how" className="relative mx-auto flex max-w-6xl flex-col gap-9 px-4 py-16 sm:px-6 lg:px-8 lg:py-[72px]">
        <Doodle name="clock" size={64} style={{ right: 64, top: 64 }} rotate={-6} delay="1.1s" />
        <div className="flex max-w-[680px] flex-col gap-3">
          <h2 className={h2}>
            From idea to impact{' '}
            <span className="landing-hand ml-2 hidden rotate-[-4deg] text-[28px] md:inline-block">in 5 steps</span>
          </h2>
          <p className="m-0 text-[17px] leading-relaxed text-[#C8C0B8]">
            Every idea moves through clear stages, so you always know where it stands and who decides next.
          </p>
        </div>
        <div className="flex flex-col gap-3.5">
          <div aria-hidden="true" className="relative hidden h-6 grid-cols-5 items-center gap-4 lg:grid">
            <div
              className="absolute top-[11px] h-0.5 rounded"
              style={{
                left: 38,
                right: 'calc((100% - 64px) / 5 - 38px)',
                background: 'linear-gradient(90deg, #E7E0D6, #93C5FD, #FCD34D, #FFD54F, #6EE7B7)',
                boxShadow: '0 0 12px rgba(255,213,79,0.55)',
              }}
            >
              <span className="landing-spark absolute -top-[5px] left-full -ml-1.5 h-3 w-3 rounded-full bg-[#FFF4B0] shadow-[0_0_14px_5px_rgba(255,213,79,0.85)]" />
            </div>
            {STEPS.map((s) => (
              <span
                key={s.status}
                className="relative ml-[30px] h-4 w-4 rounded-full border-[3px] bg-[#100D0E]"
                style={{ borderColor: s.dot, boxShadow: `0 0 10px ${s.dot}` }}
              />
            ))}
          </div>
          <ol className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((s, i) => (
              <li key={s.status} className={`flex flex-col gap-2.5 rounded-[14px] p-[22px] ${card}`}>
                <span className="flex flex-wrap items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 flex-none items-center justify-center rounded-full text-sm font-extrabold text-[#141008]"
                    style={{ background: s.dot }}
                  >
                    {i + 1}
                  </span>
                  <span className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: s.pillBg, color: s.pillFg }}>
                    {s.status}
                  </span>
                </span>
                <span className="text-[17px] font-bold">{s.title}</span>
                <span className="text-sm leading-relaxed text-[#C8C0B8]">{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── Roles ───────── */}
      <section className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 pb-10 pt-20 sm:px-6 lg:px-8 lg:pt-[88px]">
        <Doodle name="handshake" size={76} style={{ right: 60, top: 66 }} delay="1.4s" />
        <h2 className={h2}>Made for everyone on campus</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {ROLES.map((r) => (
            <div key={r.who} className={`flex flex-col gap-3.5 p-6 ${card}`}>
              <span className="text-[13px] font-semibold text-[#FFD54F]">{r.who}</span>
              <span className="text-xl font-bold leading-snug">{r.title}</span>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {r.points.map((pt) => (
                  <li key={pt} className="flex gap-2.5 text-sm leading-normal text-[#E7E0D6]">
                    <Check className="mt-0.5 h-[18px] w-[18px] flex-none text-[#FFD54F]" strokeWidth={2.4} />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
