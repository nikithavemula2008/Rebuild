import { useMemo, useState } from 'react'
import { FolderKanban, Plus, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ProjectCard } from '@/components/shared/PostCards'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Input, Select } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import { PROJECT_DOMAINS, RECRUITMENT_STATUSES } from '@/types/campus'

export function ProjectsPage() {
  const { projects } = useCampus()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [domain, setDomain] = useState('All')
  const [status, setStatus] = useState('All')

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase()
    return projects
      .filter((p) => {
        if (domain !== 'All' && p.domain !== domain) return false
        if (status !== 'All' && p.recruitmentStatus !== status) return false
        if (q) {
          const matches =
            p.title.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.technologies.some((t) => t.toLowerCase().includes(q)) ||
            p.requiredSkills.some((s) => s.toLowerCase().includes(q)) ||
            p.openRoles.some((r) => r.toLowerCase().includes(q))
          if (!matches) return false
        }
        return true
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [projects, domain, status, search])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#FFF8EC]">
            Project Collaboration
          </h1>
          <p className="mt-1 text-sm text-[#C8C0B8]">
            Find interdisciplinary teammates across AI/ML, Web, App, IoT, Robotics, Cybersecurity, and
            Data Science.
          </p>
        </div>
        <Button onClick={() => navigate('/create?type=project')}>
          <Plus className="h-4 w-4" />
          Post Project
        </Button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#958B83]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, tech stack, or role..."
            className="pl-9"
          />
        </div>

        <Select value={domain} onChange={(e) => setDomain(e.target.value)}>
          <option value="All">All Domains</option>
          {PROJECT_DOMAINS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </Select>

        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="All">All Recruitment Statuses</option>
          {RECRUITMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>

      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No matching projects found"
          description="Try broadening your domain or status filter, or launch a new collaboration project."
          action={
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSearch('')
                  setDomain('All')
                  setStatus('All')
                }}
              >
                Clear Filters
              </Button>
              <Button onClick={() => navigate('/create?type=project')}>Post Project</Button>
            </div>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  )
}

