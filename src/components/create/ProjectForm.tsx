import { useState } from 'react'
import { FolderKanban } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import { PROJECT_DOMAINS, type ProjectDomain } from '@/types/campus'

export function ProjectForm({ onBack }: { onBack: () => void }) {
  const { clubs, createProject } = useCampus()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [domain, setDomain] = useState<ProjectDomain>(PROJECT_DOMAINS[0])
  const [clubId, setClubId] = useState('')
  const [description, setDescription] = useState('')
  const [technologiesRaw, setTechnologiesRaw] = useState('')
  const [skillsRaw, setSkillsRaw] = useState('')
  const [openRolesRaw, setOpenRolesRaw] = useState('')
  const [teamSize, setTeamSize] = useState('4')
  const [timeline, setTimeline] = useState('')
  const [repoUrl, setRepoUrl] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 5) {
      setError('Please enter a clear project title.')
      return
    }
    if (description.trim().length < 20) {
      setError('Please describe the project goal and scope (at least 20 characters).')
      return
    }

    const parseList = (raw: string) =>
      raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)

    const technologies = parseList(technologiesRaw)
    const requiredSkills = parseList(skillsRaw)
    const openRoles = parseList(openRolesRaw)

    if (technologies.length === 0) {
      setError('List at least one technology or tool you plan to use.')
      return
    }

    const created = createProject({
      title,
      domain,
      clubId: clubId || undefined,
      description,
      technologies,
      requiredSkills: requiredSkills.length ? requiredSkills : technologies,
      openRoles: openRoles.length ? openRoles : ['Project Collaborator'],
      teamSize: Math.min(15, Math.max(2, Number(teamSize) || 4)),
      timeline,
      repoUrl,
    })

    if (created) navigate(`/projects/${created.id}`)
  }

  return (
    <Card>
      <CardHeader className="border-b border-[rgba(255,213,79,0.12)]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-[#059669]">
            <FolderKanban className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Launch a Project & Recruit Teammates</CardTitle>
            <p className="text-xs text-[#958B83]">
              Specify your tech stack, required skills, team capacity, and open positions.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
              Project Title <span className="text-red-500">*</span>
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. CampusTransit Live — Shuttle & Crowd Tracker"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Project Domain <span className="text-red-500">*</span>
              </label>
              <Select
                value={domain}
                onChange={(e) => setDomain(e.target.value as ProjectDomain)}
              >
                {PROJECT_DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Associated Club (optional)
              </label>
              <Select value={clubId} onChange={(e) => setClubId(e.target.value)}>
                <option value="">Independent Student Project</option>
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
              Project Description <span className="text-red-500">*</span>
            </label>
            <Textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you are building, the problem it solves, and current progress..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Technologies Used (comma-separated) <span className="text-red-500">*</span>
              </label>
              <Input
                required
                value={technologiesRaw}
                onChange={(e) => setTechnologiesRaw(e.target.value)}
                placeholder="e.g. React, TypeScript, FastAPI, Supabase"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Required Skills (comma-separated)
              </label>
              <Input
                value={skillsRaw}
                onChange={(e) => setSkillsRaw(e.target.value)}
                placeholder="e.g. REST APIs, UI Prototyping, Data Cleaning"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Total Team Size <span className="text-red-500">*</span>
              </label>
              <Input
                type="number"
                min={2}
                max={15}
                required
                value={teamSize}
                onChange={(e) => setTeamSize(e.target.value)}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Available Positions / Open Roles (comma-separated)
              </label>
              <Input
                value={openRolesRaw}
                onChange={(e) => setOpenRolesRaw(e.target.value)}
                placeholder="e.g. Mobile Developer, ML Evaluation Lead, UI Designer"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                Expected Timeline
              </label>
              <Input
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                placeholder="e.g. 6 weeks · Demo at TechExpo"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                GitHub / Design Link (optional)
              </label>
              <Input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/..."
              />
            </div>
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
            <Button type="submit" variant="secondary">
              Publish Project
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

