import { useState } from 'react'
import { MessageSquare } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import { DISCUSSION_CATEGORIES, type DiscussionCategory } from '@/types/campus'

export function DiscussionForm({ onBack }: { onBack: () => void }) {
  const { clubs, createDiscussion } = useCampus()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<DiscussionCategory>(DISCUSSION_CATEGORIES[0])
  const [clubId, setClubId] = useState('')
  const [body, setBody] = useState('')
  const [tagsRaw, setTagsRaw] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 6) {
      setError('Please enter a clear question or topic title (at least 6 characters).')
      return
    }
    if (body.trim().length < 15) {
      setError('Please provide context so fellow students can give helpful replies.')
      return
    }

    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
      .filter(Boolean)

    const created = createDiscussion({
      title,
      category,
      clubId: clubId || undefined,
      body,
      tags,
    })

    if (created) navigate(`/discussions/${created.id}`)
  }

  return (
    <Card>
      <CardHeader className="border-b border-[rgba(255,213,79,0.12)]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-[#059669]">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Start a Community Discussion</CardTitle>
            <p className="text-xs text-[#958B83]">
              Ask questions, share internships/fellowships, or start technical conversations.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
              Discussion Title / Question <span className="text-red-500">*</span>
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. How should a 1st-year balance DSA practice with building projects?"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Category <span className="text-red-500">*</span>
              </label>
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value as DiscussionCategory)}
              >
                {DISCUSSION_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Related Club (optional)
              </label>
              <Select value={clubId} onChange={(e) => setClubId(e.target.value)}>
                <option value="">Open Campus Community</option>
                {clubs.map((club) => (
                  <option key={club.id} value={club.id}>
                    {club.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
              Details & Context <span className="text-red-500">*</span>
            </label>
            <Textarea
              required
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share what you have tried, relevant links, or specific questions for seniors and peers..."
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
              Tags (comma-separated)
            </label>
            <Input
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="e.g. internships, linux, career-advice"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onBack}>
              Change Post Type
            </Button>
            <Button type="submit">Publish Discussion</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

