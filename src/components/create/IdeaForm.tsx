import { useState } from 'react'
import { Lightbulb } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import { IDEA_CATEGORIES, type IdeaCategory } from '@/types/campus'

export function IdeaForm({ onBack }: { onBack: () => void }) {
  const { clubs, createIdea } = useCampus()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<IdeaCategory>(IDEA_CATEGORIES[0])
  const [clubId, setClubId] = useState('')
  const [description, setDescription] = useState('')
  const [expectedImpact, setExpectedImpact] = useState('')
  const [tagsRaw, setTagsRaw] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 6) {
      setError('Please provide a descriptive idea title (at least 6 characters).')
      return
    }
    if (description.trim().length < 20) {
      setError('Please describe your idea and why it matters (at least 20 characters).')
      return
    }

    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
      .filter(Boolean)

    const created = createIdea({
      title,
      description,
      category,
      clubId: clubId || undefined,
      expectedImpact,
      tags,
    })

    if (created) navigate(`/ideas/${created.id}`)
  }

  return (
    <Card>
      <CardHeader className="border-b border-[rgba(255,213,79,0.12)]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFD54F]/12 text-[#FFD54F]">
            <Lightbulb className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Submit an Idea / Suggestion</CardTitle>
            <p className="text-xs text-[#958B83]">
              Propose club initiatives, workshop improvements, or campus upgrades.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
              Idea Title <span className="text-red-500">*</span>
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Monthly Cross-Club First Pull Request Mentorship Clinic"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Category <span className="text-red-500">*</span>
              </label>
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value as IdeaCategory)}
              >
                {IDEA_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Related Club / Chapter (optional)
              </label>
              <Select value={clubId} onChange={(e) => setClubId(e.target.value)}>
                <option value="">General Campus / Not club-specific</option>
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
              Detailed Proposal <span className="text-red-500">*</span>
            </label>
            <Textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain the problem students face today, how your idea solves it, and how clubs or administration could execute it..."
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
              Expected Impact (optional)
            </label>
            <Input
              value={expectedImpact}
              onChange={(e) => setExpectedImpact(e.target.value)}
              placeholder="e.g. Helps 80+ first-years make their first open-source contribution"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
              Tags (comma-separated)
            </label>
            <Input
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="e.g. mentorship, open-source, freshers"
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
            <Button type="submit">Publish Idea</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

