import { useMemo, useState } from 'react'
import { Lightbulb, Plus, Search } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { IdeaCard } from '@/components/shared/PostCards'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Input, Select } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import { IDEA_CATEGORIES, IDEA_STATUSES } from '@/types/campus'

type SortOption = 'newest' | 'popular' | 'discussed'

export function IdeasPage() {
  const { ideas, getCommentsFor } = useCampus()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>(searchParams.get('category') || 'All')
  const [status, setStatus] = useState<string>('All')
  const [sortBy, setSortBy] = useState<SortOption>('popular')

  const filteredIdeas = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = ideas.filter((idea) => {
      if (category !== 'All' && idea.category !== category) return false
      if (status !== 'All' && idea.status !== status) return false
      if (q) {
        const matches =
          idea.title.toLowerCase().includes(q) ||
          idea.description.toLowerCase().includes(q) ||
          idea.tags.some((t) => t.toLowerCase().includes(q))
        if (!matches) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') return b.upvoterIds.length - a.upvoterIds.length
      if (sortBy === 'discussed') {
        return getCommentsFor('idea', b.id).length - getCommentsFor('idea', a.id).length
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [ideas, category, status, search, sortBy, getCommentsFor])

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    IDEA_STATUSES.forEach((s) => {
      counts[s] = ideas.filter((i) => i.status === s).length
    })
    return counts
  }, [ideas])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#FFF8EC]">Ideas & Suggestions</h1>
          <p className="mt-1 text-sm text-[#C8C0B8]">
            Propose new initiatives for clubs, chapters, academics, and campus life, and track them
            from proposal to implementation.
          </p>
        </div>
        <Button onClick={() => navigate('/create?type=idea')}>
          <Plus className="h-4 w-4" />
          Submit Idea
        </Button>
      </div>

      {/* Status Pipeline Summary */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {IDEA_STATUSES.map((s) => {
          const active = status === s
          return (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(active ? 'All' : s)}
              className={`rounded-xl border p-3 text-left transition-colors ${
                active
                  ? 'border-[#4F46E5] bg-[#FFD54F]/15'
                  : 'border-[rgba(255,213,79,0.18)] bg-[#211719] hover:border-slate-300'
              }`}
            >
              <span className="block text-xs font-medium text-[#958B83]">{s}</span>
              <span className="mt-1 block text-xl font-bold text-[#FFF8EC]">{statusCounts[s]}</span>
            </button>
          )
        })}
      </div>

      {/* Filter Bar */}
      <div className="grid gap-3 rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#958B83]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ideas or #tags..."
            className="pl-9"
          />
        </div>

        <Select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All Categories</option>
          {IDEA_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>

        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="All">All Statuses</option>
          {IDEA_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>

        <Select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)}>
          <option value="popular">Sort: Most Popular</option>
          <option value="newest">Sort: Newest</option>
          <option value="discussed">Sort: Most Discussed</option>
        </Select>
      </div>

      {filteredIdeas.length === 0 ? (
        <EmptyState
          icon={Lightbulb}
          title="No ideas match your filters"
          description="Try clearing your category or status filter, or submit a brand-new suggestion for the campus."
          action={
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSearch('')
                  setCategory('All')
                  setStatus('All')
                }}
              >
                Reset Filters
              </Button>
              <Button onClick={() => navigate('/create?type=idea')}>Submit Idea</Button>
            </div>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredIdeas.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} />
          ))}
        </div>
      )}
    </div>
  )
}

