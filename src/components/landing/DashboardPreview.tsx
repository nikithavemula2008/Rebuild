/** A small, static mock of the dashboard inside a laptop frame. Decorative. */
const NAV = [
  'Home / Dashboard',
  'Ideas & Suggestions',
  'Project Collaboration',
  'Event Experiences',
  'Discussions',
  'Clubs & Chapters',
  'Saved Posts',
  'My Profile',
]

const STATS = [
  ['Ideas', '8', '3 approved'],
  ['Projects', '6', '5 recruiting'],
  ['Experiences', '5', 'event notes'],
  ['Discussions', '5', '7 replies'],
]

const IDEAS = [
  ['Technical Clubs', 'Weekend “First Pull Request” Mentorship Clinics', 'ACM Coding Chapter · 6 upvotes'],
  ['Events', 'Pre-Hackathon Team Mixer & Pitch Night', 'Ignite E-Cell · 5 upvotes'],
]

const EVENTS = [
  ['First Pull Request & Git Clinic', 'Workshop · ACM Coding Chapter'],
  ['Paper Reading: Multimodal Agents', 'Seminar · Tensor AI/ML'],
  ['ROS2 & Autonomous Navigation Lab', 'Technical · Aurora Robotics'],
]

const PROJECTS = ['CampusTransit Live — Shuttle Tracker', 'SyllabusRAG — Course & Lab Assistant']

const card = 'rounded-lg border border-[#FFD54F]/15 bg-[#211719]'

export function DashboardPreview() {
  return (
    <div
      role="img"
      aria-label="Preview of the REBUILT dashboard with trending ideas and upcoming events"
      className="relative w-full max-w-[980px]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-[10%] bottom-0 top-[12%] rounded-full blur-[30px]"
        style={{ background: 'radial-gradient(ellipse, rgba(255,213,79,0.28) 0%, transparent 65%)' }}
      />
      <div aria-hidden="true" className="relative origin-bottom [transform:perspective(1800px)_rotateX(7deg)]">
        <div className="overflow-hidden rounded-t-[18px] rounded-b-md border-[12px] border-b-[16px] border-[#0B0809] bg-[#100D0E] shadow-[0_0_0_1px_rgba(255,213,79,0.22),0_40px_90px_rgba(0,0,0,0.6)]">
          <div className="flex h-[300px] text-xs sm:h-[540px]">
            <div className="hidden w-44 flex-none flex-col gap-1 border-r border-[#FFD54F]/10 bg-[#140F11] p-3 sm:flex">
              <span className="flex items-center gap-2 pb-2.5">
                <span className="h-[22px] w-[22px] rounded-md bg-[#FFD54F]" />
                <span className="text-[13px] font-bold">REBUILT</span>
              </span>
              <span className="mb-1.5 rounded-md bg-[#FFD54F] p-1.5 text-center text-[11px] font-semibold text-[#141008]">
                + Create Post
              </span>
              {NAV.map((n, i) => (
                <span
                  key={n}
                  className={`rounded-md px-2 py-1.5 text-[11px] ${i === 0 ? 'bg-[#FFD54F]/12 text-[#FFD54F]' : 'text-[#C8C0B8]'}`}
                >
                  {n}
                </span>
              ))}
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-center gap-2 border-b border-[#FFD54F]/10 px-4 py-2.5">
                <span className="max-w-[340px] flex-1 rounded-md border border-[#FFD54F]/15 bg-[#190B12] px-2.5 py-1.5 text-[11px] text-[#958B83]">
                  Search ideas, projects, clubs…
                </span>
                <span className="flex-1" />
                <span className="rounded-md border border-[#FFD54F]/20 px-2 py-1 text-[11px] font-semibold">Aarav</span>
              </div>
              <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-4">
                <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#FFD54F]/20 bg-gradient-to-br from-[#2A1D1B] to-[#211719] px-4 py-3.5">
                  <span className="flex flex-col gap-1">
                    <span className="text-lg font-bold">Welcome back, Aarav</span>
                    <span className="text-[11px] text-[#C8C0B8]">
                      Propose improvements, recruit teammates and learn from event takeaways.
                    </span>
                  </span>
                  <span className="flex-none rounded-md bg-[#FFD54F] px-3 py-1.5 text-[11px] font-semibold text-[#141008]">
                    + Create Post
                  </span>
                </div>
                <div className="flex gap-2.5">
                  {STATS.map(([label, n, sub]) => (
                    <div key={label} className={`min-w-0 flex-1 px-3 py-2.5 ${card}`}>
                      <div className="text-[11px] text-[#C8C0B8]">{label}</div>
                      <div className="text-xl font-bold">{n}</div>
                      <div className="text-[11px] text-[#958B83]">{sub}</div>
                    </div>
                  ))}
                </div>
                <div className="flex min-h-0 flex-1 gap-3">
                  <div className="flex min-w-0 flex-[2] flex-col gap-2">
                    <span className="text-[13px] font-semibold">Trending ideas</span>
                    <div className="flex gap-2.5">
                      {IDEAS.map(([cat, title, meta]) => (
                        <div key={title} className={`flex min-w-0 flex-1 flex-col gap-1.5 p-3 ${card}`}>
                          <span className="flex flex-wrap gap-1">
                            <span className="rounded-full border border-[#FFD54F]/40 px-1.5 text-[11px] text-[#FFE082]">{cat}</span>
                            <span className="rounded-full bg-[#FFD54F]/16 px-1.5 text-[11px] font-semibold text-[#FFE082]">Approved</span>
                          </span>
                          <span className="text-[13px] font-semibold leading-tight">{title}</span>
                          <span className="text-[11px] text-[#958B83]">{meta}</span>
                        </div>
                      ))}
                    </div>
                    <span className="text-[13px] font-semibold">Projects looking for teammates</span>
                    {PROJECTS.map((p) => (
                      <div key={p} className={`flex items-center justify-between gap-2 px-3 py-2 ${card}`}>
                        <span className="text-xs font-semibold">{p}</span>
                        <span className="rounded-full bg-[#059669]/18 px-2 text-[11px] font-semibold text-[#6EE7B7]">Recruiting</span>
                      </div>
                    ))}
                  </div>
                  <div className={`hidden min-w-0 flex-1 flex-col gap-2 p-2.5 md:flex ${card}`}>
                    <span className="text-[13px] font-semibold">Upcoming events</span>
                    {EVENTS.map(([t, d]) => (
                      <div key={t} className="rounded-md border border-[#FFD54F]/12 bg-[#190B12] px-2.5 py-2">
                        <div className="text-xs font-semibold leading-tight">{t}</div>
                        <div className="text-[11px] text-[#958B83]">{d}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="relative -mx-[5%] h-[18px] rounded-b-[14px] bg-gradient-to-b from-[#3A2E2A] to-[#1C1517] shadow-[0_18px_30px_rgba(0,0,0,0.5)]">
          <span className="absolute left-1/2 top-0 h-1.5 w-[120px] -translate-x-1/2 rounded-b-lg bg-[#140F11]" />
        </div>
      </div>
    </div>
  )
}
