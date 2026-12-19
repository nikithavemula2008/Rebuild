import { useState } from 'react'
import { BookOpen, ImagePlus, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import { compressImage } from '@/lib/image'

const MAX_ATTACHMENTS = 3
import {
  EVENT_EXPERIENCE_CATEGORIES,
  type EventExperienceCategory,
  type ExperienceAttachment,
} from '@/types/campus'

export function ExperienceForm({ onBack }: { onBack: () => void }) {
  const { clubs, createExperience } = useCampus()
  const navigate = useNavigate()

  const [eventName, setEventName] = useState('')
  const [organizer, setOrganizer] = useState('')
  const [eventCategory, setEventCategory] = useState<EventExperienceCategory>(
    EVENT_EXPERIENCE_CATEGORIES[0],
  )
  const [eventDate, setEventDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [clubId, setClubId] = useState('')
  const [title, setTitle] = useState('')
  const [detailedExperience, setDetailedExperience] = useState('')
  const [whatLearned, setWhatLearned] = useState('')
  const [preparationTips, setPreparationTips] = useState('')
  const [whatWentWell, setWhatWentWell] = useState('')
  const [whatCouldImprove, setWhatCouldImprove] = useState('')
  const [adviceForFuture, setAdviceForFuture] = useState('')
  const [tagsRaw, setTagsRaw] = useState('')
  const [attachments, setAttachments] = useState<ExperienceAttachment[]>([])
  const [error, setError] = useState<string | null>(null)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget
    const files = Array.from(input.files ?? [])
    input.value = ''
    if (!files.length) return
    const room = MAX_ATTACHMENTS - attachments.length
    if (room <= 0) {
      setError(`You can attach up to ${MAX_ATTACHMENTS} images.`)
      return
    }
    setError(files.length > room ? `Only the first ${room} image(s) were added (limit ${MAX_ATTACHMENTS}).` : null)
    for (const file of files.slice(0, room)) {
      try {
        const url = await compressImage(file)
        setAttachments((prev) => [...prev, { id: crypto.randomUUID(), name: file.name, url }])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not add that image.')
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!eventName.trim() || !organizer.trim() || !title.trim()) {
      setError('Please fill in the event name, organizer, and experience title.')
      return
    }
    if (
      !detailedExperience.trim() ||
      !whatLearned.trim() ||
      !preparationTips.trim() ||
      !adviceForFuture.trim()
    ) {
      setError(
        'Please complete the experience narrative, key learnings, preparation tips, and advice for future participants.',
      )
      return
    }

    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
      .filter(Boolean)

    const created = createExperience({
      eventName,
      organizer,
      eventCategory,
      eventDate,
      clubId: clubId || undefined,
      title,
      detailedExperience,
      whatLearned,
      preparationTips,
      whatWentWell: whatWentWell.trim() || 'Smooth event flow and engaging peer collaboration.',
      whatCouldImprove: whatCouldImprove.trim() || 'No major issues noted.',
      adviceForFuture,
      attachments,
      tags,
    })

    if (created) navigate(`/experiences/${created.id}`)
  }

  return (
    <Card>
      <CardHeader className="border-b border-[rgba(255,213,79,0.12)]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFD54F]/12 text-[#FFD54F]">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Share an Event Experience</CardTitle>
            <p className="text-xs text-[#958B83]">
              Document lessons learned, preparation tips, and candid feedback to build our campus
              knowledge repository.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Event Name <span className="text-red-500">*</span>
              </label>
              <Input
                required
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder="e.g. HackCampus 2026"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Organizer / Club / Chapter <span className="text-red-500">*</span>
              </label>
              <Input
                required
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                placeholder="e.g. ACM Coding Chapter & CS Dept"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Event Category <span className="text-red-500">*</span>
              </label>
              <Select
                value={eventCategory}
                onChange={(e) => setEventCategory(e.target.value as EventExperienceCategory)}
              >
                {EVENT_EXPERIENCE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Event Date <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Link to Campus Club (optional)
              </label>
              <Select value={clubId} onChange={(e) => setClubId(e.target.value)}>
                <option value="">None / External Event</option>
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
              Experience Title <span className="text-red-500">*</span>
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. How Our 4-Person Team Shipped an Offline Campus App in 36 Hours"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
              Detailed Experience <span className="text-red-500">*</span>
            </label>
            <Textarea
              required
              rows={4}
              value={detailedExperience}
              onChange={(e) => setDetailedExperience(e.target.value)}
              placeholder="Walk future students through what happened, your role, challenges faced, and how you navigated them..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                What did you learn? <span className="text-red-500">*</span>
              </label>
              <Textarea
                required
                rows={3}
                value={whatLearned}
                onChange={(e) => setWhatLearned(e.target.value)}
                placeholder="Core technical, teamwork, or strategic lessons..."
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Preparation tips <span className="text-red-500">*</span>
              </label>
              <Textarea
                required
                rows={3}
                value={preparationTips}
                onChange={(e) => setPreparationTips(e.target.value)}
                placeholder="Tools, boilerplate, hardware spares, or prep steps to do beforehand..."
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                What went well?
              </label>
              <Textarea
                rows={3}
                value={whatWentWell}
                onChange={(e) => setWhatWentWell(e.target.value)}
                placeholder="Mentorship, logistics, team workflow highlights..."
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                What could be improved?
              </label>
              <Textarea
                rows={3}
                value={whatCouldImprove}
                onChange={(e) => setWhatCouldImprove(e.target.value)}
                placeholder="Constructive feedback on scheduling, infrastructure, or rules..."
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
              Advice for future participants <span className="text-red-500">*</span>
            </label>
            <Textarea
              required
              rows={2}
              value={adviceForFuture}
              onChange={(e) => setAdviceForFuture(e.target.value)}
              placeholder="One practical piece of advice you wish you knew before attending..."
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#E7E0D6]">
              Optional Photographs or Diagrams (up to 3 images, resized automatically)
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-[#190B12] px-4 py-4 text-xs font-medium text-[#C8C0B8] hover:border-[#4F46E5] hover:bg-[#FFD54F]/10">
              <ImagePlus className="h-4 w-4 text-[#FFD54F]" />
              <span>Upload event photos or architecture snapshots</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => void handleImageUpload(e)}
                className="sr-only"
              />
            </label>

            {attachments.length > 0 && (
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="relative overflow-hidden rounded-lg border border-[rgba(255,213,79,0.18)] bg-[#211719]"
                  >
                    <img src={att.url} alt={att.name} className="h-24 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) => prev.filter((item) => item.id !== att.id))
                      }
                      className="absolute right-1.5 top-1.5 rounded-md bg-[#211719]/90 p-1 text-red-600 shadow-xs hover:bg-red-50"
                      aria-label="Remove attachment"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <p className="truncate px-2 py-1 text-[11px] text-[#C8C0B8]">{att.name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
              Tags (comma-separated)
            </label>
            <Input
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="e.g. hackathon, pitching, robotics"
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
            <Button type="submit">Publish Experience</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

