import { useMemo, useState } from 'react'
import { MessageSquare, Plus, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { DiscussionCard } from '@/components/shared/PostCards'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Input, Select } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import { DISCUSSION_CATEGORIES } from '@/types/campus'

export function DiscussionsPage() {
  const { discussions, getCommentsFor } = useCampus()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sortBy, setSortBy] = useState<'popular' | 'recent' | 'discussed'>('popular')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = discussions.filter((d) => {
      if (category !== 'All' && d.category !== category) return false
      if (q) {
        const matches =
          d.title.toLowerCase().includes(q) ||
          d.body.toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q))
        if (!matches) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') return b.upvoterIds.length - a.upvoterIds.length
      if (sortBy === 'discussed') {
        return getCommentsFor('discussion', b.id).length - getCommentsFor('discussion', a.id).length
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [discussions, category, search, sortBy, getCommentsFor])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#FFF8EC]">
            Discussions & Community Forum
          </h1>
          <p className="mt-1 text-sm text-[#C8C0B8]">
            Ask questions, share opportunities, troubleshoot technical hurdles, and collaborate
            across departments.
          </p>
        </div>
        <Button onClick={() => navigate('/create?type=discussion')}>
          <Plus className="h-4 w-4" />
          Start Discussion
        </Button>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory('All')}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            category === 'All'
              ? 'border-[#4F46E5] bg-[#FFD54F] text-white'
              : 'border-[rgba(255,213,79,0.18)] bg-[#211719] text-[#C8C0B8] hover:bg-[#190B12]'
          }`}
        >
          All Topics
        </button>
        {DISCUSSION_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              category === cat
                ? 'border-[#4F46E5] bg-[#FFD54F] text-white'
                : 'border-[rgba(255,213,79,0.18)] bg-[#211719] text-[#C8C0B8] hover:bg-[#190B12]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-3 rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#958B83]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search discussions, questions, or #tags..."
            className="pl-9"
          />
        </div>

        <Select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'popular' | 'recent' | 'discussed')}
        >
          <option value="popular">Popular Discussions</option>
          <option value="recent">Recent Discussions</option>
          <option value="discussed">Most Replies</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No discussions found"
          description="Try another topic or start a new conversation with the campus community."
          action={<Button onClick={() => navigate('/create?type=discussion')}>Start Discussion</Button>}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((discussion) => (
            <DiscussionCard key={discussion.id} discussion={discussion} />
          ))}
        </div>
      )}
    </div>
  )
}

