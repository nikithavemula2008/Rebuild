import { useMemo, useState } from 'react'
import { BookOpen, Plus, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ExperienceCard } from '@/components/shared/PostCards'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Input, Select } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import { EVENT_EXPERIENCE_CATEGORIES } from '@/types/campus'

export function ExperiencesPage() {
  const { experiences } = useCampus()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [organizer, setOrganizer] = useState('All')
  const [sortBy, setSortBy] = useState<'recent_event' | 'popular' | 'newest_post'>('recent_event')

  const organizers = useMemo(() => {
    const set = new Set(experiences.map((e) => e.organizer))
    return [...set].sort()
  }, [experiences])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = experiences.filter((exp) => {
      if (category !== 'All' && exp.eventCategory !== category) return false
      if (organizer !== 'All' && exp.organizer !== organizer) return false
      if (q) {
        const matches =
          exp.eventName.toLowerCase().includes(q) ||
          exp.title.toLowerCase().includes(q) ||
          exp.organizer.toLowerCase().includes(q) ||
          exp.whatLearned.toLowerCase().includes(q) ||
          exp.preparationTips.toLowerCase().includes(q) ||
          exp.tags.some((t) => t.toLowerCase().includes(q))
        if (!matches) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') return b.upvoterIds.length - a.upvoterIds.length
      if (sortBy === 'newest_post') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }
      return new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime()
    })
  }, [experiences, category, organizer, search, sortBy])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#FFF8EC]">
            Event Experiences & Knowledge Repository
          </h1>
          <p className="mt-1 text-sm text-[#C8C0B8]">
            Learn from fellow students&apos; real takeaways, preparation playbooks, and candid
            post-event reflections across hackathons, workshops, and fests.
          </p>
        </div>
        <Button onClick={() => navigate('/create?type=experience')}>
          <Plus className="h-4 w-4" />
          Share Experience
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="grid gap-3 rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#958B83]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events, tips, or learnings..."
            className="pl-9"
          />
        </div>

        <Select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All Event Categories</option>
          {EVENT_EXPERIENCE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>

        <Select value={organizer} onChange={(e) => setOrganizer(e.target.value)}>
          <option value="All">All Organizers / Clubs</option>
          {organizers.map((org) => (
            <option key={org} value={org}>
              {org}
            </option>
          ))}
        </Select>

        <Select
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as 'recent_event' | 'popular' | 'newest_post')
          }
        >
          <option value="recent_event">Sort: Event Date (Newest)</option>
          <option value="popular">Sort: Most Helpful</option>
          <option value="newest_post">Sort: Recently Published</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No event experiences match your filters"
          description="Be the first to document preparation tips and lessons learned from this event."
          action={
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSearch('')
                  setCategory('All')
                  setOrganizer('All')
                }}
              >
                Reset Filters
              </Button>
              <Button onClick={() => navigate('/create?type=experience')}>
                Share Experience
              </Button>
            </div>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((exp) => (
            <ExperienceCard key={exp.id} experience={exp} />
          ))}
        </div>
      )}
    </div>
  )
}

