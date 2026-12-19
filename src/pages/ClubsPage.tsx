import { useMemo, useState } from 'react'
import { Building2, Calendar, ClipboardList, Search, ShieldCheck, Users } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ClubAdminRecruitmentPanel } from '@/components/clubs/ClubAdminRecruitmentPanel'
import { ClubApplicationModal } from '@/components/clubs/ClubApplicationModal'
import { getClubActionState } from '@/components/clubs/clubStatusUtils'
import { MyClubApplications } from '@/components/clubs/MyClubApplications'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Input, Select } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import { CLUB_CATEGORIES, type Club } from '@/types/campus'

type ClubsTab = 'directory' | 'applications' | 'admin'

export function ClubsPage() {
  const { clubs, currentUser, clubApplications, isClubAdmin, ideas, projects, showToast } =
    useCampus()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const hasAdminAccess = useMemo(
    () => clubs.some((c) => isClubAdmin(c.id)),
    [clubs, isClubAdmin],
  )

  const [activeTab, setActiveTab] = useState<ClubsTab>(() => {
    const t = searchParams.get('tab')
    if (t === 'applications') return 'applications'
    if (t === 'admin' && hasAdminAccess) return 'admin'
    return 'directory'
  })

  // Follow ?tab= when it changes (e.g. from a notification link).
  const tabParam = searchParams.get('tab')
  const [lastTabParam, setLastTabParam] = useState(tabParam)
  if (tabParam !== lastTabParam) {
    setLastTabParam(tabParam)
    if (tabParam === 'applications') setActiveTab('applications')
    else if (tabParam === 'admin' && hasAdminAccess) setActiveTab('admin')
  }

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [applyingClub, setApplyingClub] = useState<Club | null>(null)

  const myApplicationCount = useMemo(() => {
    if (!currentUser) return 0
    return clubApplications.filter((a) => a.studentId === currentUser.id).length
  }, [clubApplications, currentUser])

  const filteredClubs = useMemo(() => {
    const q = search.trim().toLowerCase()
    return clubs.filter((club) => {
      if (category !== 'All' && club.category !== category) return false
      if (q) {
        const matches =
          club.name.toLowerCase().includes(q) ||
          club.tagline.toLowerCase().includes(q) ||
          club.domain.toLowerCase().includes(q) ||
          club.category.toLowerCase().includes(q)
        if (!matches) return false
      }
      return true
    })
  }, [clubs, category, search])

  const switchTab = (tab: ClubsTab) => {
    setActiveTab(tab)
    if (tab === 'directory') {
      setSearchParams({})
    } else {
      setSearchParams({ tab })
    }
  }

  const handleApplyClick = (club: Club) => {
    if (!currentUser) {
      showToast('Sign in required', 'Please sign in to apply for club membership.', 'error')
      navigate('/login')
      return
    }
    setApplyingClub(club)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#FFF8EC]">
            Clubs & Chapters Directory
          </h1>
          <p className="mt-1 text-sm text-[#C8C0B8]">
            Explore student chapters, apply for membership, and track your recruitment progress.
          </p>
        </div>

        {/* Module-Scoped Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={activeTab === 'directory' ? 'default' : 'outline'}
            onClick={() => switchTab('directory')}
          >
            <Building2 className="h-3.5 w-3.5" />
            Clubs Directory
          </Button>
          <Button
            size="sm"
            variant={activeTab === 'applications' ? 'default' : 'outline'}
            onClick={() => switchTab('applications')}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            My Applications{myApplicationCount > 0 ? ` (${myApplicationCount})` : ''}
          </Button>
          {hasAdminAccess && (
            <Button
              size="sm"
              variant={activeTab === 'admin' ? 'default' : 'outline'}
              onClick={() => switchTab('admin')}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Recruitment Admin
            </Button>
          )}
        </div>
      </div>

      {activeTab === 'applications' && (
        <MyClubApplications onBrowseClubs={() => switchTab('directory')} />
      )}

      {activeTab === 'admin' && hasAdminAccess && (
        <ClubAdminRecruitmentPanel initialClubId={searchParams.get('clubId') ?? undefined} />
      )}

      {activeTab === 'directory' && (
        <>
          <div className="grid gap-3 rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-4 sm:grid-cols-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#958B83]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search clubs, domains, or activities..."
                className="pl-9"
              />
            </div>

            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="All">All Club Categories</option>
              {CLUB_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>

          {filteredClubs.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No clubs match your search"
              description="Try selecting a different club category or clearing your search."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch('')
                    setCategory('All')
                  }}
                >
                  Reset Filters
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredClubs.map((club) => {
                const isMember = currentUser ? club.memberIds.includes(currentUser.id) : false
                const application = currentUser
                  ? clubApplications.find(
                      (a) => a.clubId === club.id && a.studentId === currentUser.id,
                    )
                  : undefined
                const actionState = getClubActionState(isMember, application)
                const clubIdeas = ideas.filter((i) => i.clubId === club.id).length
                const clubProjects = projects.filter((p) => p.clubId === club.id).length

                return (
                  <Card
                    key={club.id}
                    className="flex h-full flex-col justify-between transition-shadow hover:shadow-md"
                  >
                    <CardContent className="flex flex-1 flex-col gap-4 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-xs"
                            style={{ backgroundColor: club.accentColor }}
                          >
                            {club.logoCode}
                          </div>
                          <div>
                            <Link
                              to={`/clubs/${club.id}`}
                              className="text-base font-semibold text-[#FFF8EC] hover:text-[#FFD54F]"
                            >
                              {club.name}
                            </Link>
                            <p className="text-xs text-[#958B83]">{club.category}</p>
                          </div>
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed text-[#C8C0B8]">{club.tagline}</p>

                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="outline">{club.domain}</Badge>
                      </div>

                      <div className="space-y-1.5 rounded-lg bg-[#190B12] p-3 text-xs text-[#C8C0B8]">
                        <p className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#958B83]" />
                          {club.meetingSchedule}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-[#958B83]" />
                          {club.memberIds.length} members · {clubProjects} projects · {clubIdeas}{' '}
                          suggestions
                        </p>
                      </div>

                      <div className="mt-auto flex items-center gap-2 pt-1">
                        <Button asChild variant="outline" size="sm" className="flex-1">
                          <Link to={`/clubs/${club.id}`}>Explore Club</Link>
                        </Button>
                        {actionState.canApply ? (
                          <Button size="sm" onClick={() => handleApplyClick(club)}>
                            {actionState.label}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant={actionState.variant}
                            onClick={() => switchTab('applications')}
                          >
                            {actionState.label}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </>
      )}

      <ClubApplicationModal
        club={applyingClub}
        open={Boolean(applyingClub)}
        onOpenChange={(open) => !open && setApplyingClub(null)}
        onSubmitted={() => switchTab('applications')}
      />
    </div>
  )
}
