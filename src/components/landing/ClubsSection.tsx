import { Link } from 'react-router-dom'
import { Doodle } from '@/components/landing/Doodles'
import { useCampus } from '@/context/CampusContext'

export function ClubsSection() {
  const { clubs } = useCampus()

  return (
    <section id="clubs" className="my-10 border-y border-[#FFD54F]/10 bg-[#140F11]">
      <div className="relative mx-auto flex max-w-6xl flex-col gap-7 px-4 py-16 sm:px-6 lg:px-8">
        <Doodle name="calendar" size={56} style={{ right: 250, top: 46 }} rotate={-8} delay="0.2s" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex max-w-[640px] flex-col gap-2.5">
            <h2 className="m-0 text-3xl font-extrabold leading-tight sm:text-4xl">Every club, one front door</h2>
            <p className="m-0 text-base leading-relaxed text-[#C8C0B8]">
              Apply once, then follow your application from shortlist to interview to result. Club leads run the whole
              recruitment round here.
            </p>
          </div>
          <Link
            to="/clubs"
            className="inline-flex min-h-11 items-center rounded-[10px] border border-[#FFD54F]/30 px-4 text-sm font-semibold text-[#FFE082] hover:bg-[#FFD54F]/10"
          >
            Browse all clubs →
          </Link>
        </div>
        <div
          className="landing-strip overflow-hidden"
          style={{
            maskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
          }}
        >
          <div className="landing-track flex w-max gap-3 pr-3">
            {[false, true].map((dup) =>
              clubs.map((club) => (
                <Link
                  key={`${dup ? 'dup-' : ''}${club.id}`}
                  to={`/clubs/${club.id}`}
                  aria-hidden={dup || undefined}
                  tabIndex={dup ? -1 : undefined}
                  className={`flex w-[300px] flex-none items-center gap-3 rounded-xl border border-[#FFD54F]/16 bg-[#1A1214] p-3.5 hover:border-[#FFD54F]/40 ${dup ? 'landing-dup' : ''}`}
                >
                  <span
                    className="flex h-10 w-10 flex-none items-center justify-center rounded-[10px] text-[13px] font-bold text-white"
                    style={{ background: club.accentColor }}
                  >
                    {club.logoCode}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-semibold">{club.name}</span>
                    <span className="truncate text-xs text-[#958B83]">{club.category}</span>
                  </span>
                </Link>
              )),
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
