import { useMemo, useState } from 'react'
import {
  BookOpen,
  Building2,
  Camera,
  Check,
  Edit3,
  FolderKanban,
  Lightbulb,
  Mail,
  MessageSquare,
  RotateCcw,
  User,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  DiscussionCard,
  ExperienceCard,
  IdeaCard,
  ProjectCard,
} from '@/components/shared/PostCards'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { Input, Select, Textarea } from '@/components/ui/input'
import { useCampus } from '@/context/campus-context'
import { compressImage } from '@/lib/image'

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate']

export function ProfilePage() {
  const {
    currentUser,
    clubs,
    ideas,
    projects,
    experiences,
    discussions,
    comments,
    updateProfile,
    resetDemoData,
    showToast,
    isSupabaseReady,
  } = useCampus()

  const [editing, setEditing] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  const [fullName, setFullName] = useState(currentUser?.fullName ?? '')
  const [department, setDepartment] = useState(currentUser?.department ?? '')
  const [academicYear, setAcademicYear] = useState(currentUser?.academicYear ?? '3rd Year')
  const [bio, setBio] = useState(currentUser?.bio ?? '')
  const [skillsRaw, setSkillsRaw] = useState((currentUser?.skills ?? []).join(', '))
  const [interestsRaw, setInterestsRaw] = useState((currentUser?.interests ?? []).join(', '))
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatarUrl ?? '')

  const startEditing = () => {
    if (!currentUser) return
    setFullName(currentUser.fullName)
    setDepartment(currentUser.department)
    setAcademicYear(currentUser.academicYear)
    setBio(currentUser.bio)
    setSkillsRaw(currentUser.skills.join(', '))
    setInterestsRaw(currentUser.interests.join(', '))
    setAvatarUrl(currentUser.avatarUrl ?? '')
    setEditing(true)
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    try {
      setAvatarUrl(await compressImage(file, 256, 0.85))
    } catch (err) {
      showToast('Could not use that photo', err instanceof Error ? err.message : undefined, 'error')
    }
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const parseList = (raw: string) =>
      raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)

    updateProfile({
      fullName: fullName.trim() || currentUser?.fullName,
      department: department.trim() || currentUser?.department,
      academicYear,
      bio: bio.trim(),
      skills: parseList(skillsRaw),
      interests: parseList(interestsRaw),
      avatarUrl: avatarUrl.trim() || undefined,
    })
    setEditing(false)
  }

  const myClubs = useMemo(
    () => (currentUser ? clubs.filter((c) => c.memberIds.includes(currentUser.id)) : []),
    [clubs, currentUser],
  )
  const myIdeas = useMemo(
    () => (currentUser ? ideas.filter((i) => i.authorId === currentUser.id) : []),
    [ideas, currentUser],
  )
  const myProjects = useMemo(
    () =>
      currentUser
        ? projects.filter(
            (p) => p.ownerId === currentUser.id || p.members.some((m) => m.userId === currentUser.id),
          )
        : [],
    [projects, currentUser],
  )
  const myExperiences = useMemo(
    () => (currentUser ? experiences.filter((e) => e.authorId === currentUser.id) : []),
    [experiences, currentUser],
  )
  const myDiscussions = useMemo(
    () => (currentUser ? discussions.filter((d) => d.authorId === currentUser.id) : []),
    [discussions, currentUser],
  )
  const myCommentCount = useMemo(
    () => (currentUser ? comments.filter((c) => c.authorId === currentUser.id).length : 0),
    [comments, currentUser],
  )

  if (!currentUser) {
    return (
      <EmptyState
        icon={User}
        title="No active student profile"
        description="Click Sign In in the top header to sign in, register, or switch to a demo student profile."
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          {!editing ? (
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <Avatar name={currentUser.fullName} src={currentUser.avatarUrl} size="lg" />
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold tracking-tight text-[#FFF8EC]">
                      {currentUser.fullName}
                    </h1>
                    <Badge variant="default">{currentUser.academicYear}</Badge>
                    {currentUser.role !== 'student' && (
                      <Badge variant="emerald">Club / Chapter Lead</Badge>
                    )}
                  </div>
                  <p className="text-sm font-medium text-[#C8C0B8]">{currentUser.department}</p>
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#958B83]">
                    <Mail className="h-3.5 w-3.5" />
                    {currentUser.email}
                  </p>
                  <p className="max-w-2xl pt-1 text-sm leading-relaxed text-[#E7E0D6]">
                    {currentUser.bio || 'No bio added yet.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={startEditing}>
                  <Edit3 className="h-4 w-4" />
                  Edit Profile
                </Button>
                {!isSupabaseReady && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[#958B83]"
                    onClick={() => setConfirmReset(true)}
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset Demo Data
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar name={fullName || currentUser.fullName} src={avatarUrl} size="lg" />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[rgba(255,213,79,0.18)] bg-[#211719] px-3 py-1.5 text-xs font-medium text-[#E7E0D6] hover:bg-[#190B12]">
                  <Camera className="h-3.5 w-3.5" />
                  Upload Profile Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleAvatarUpload(e)}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">Full Name</label>
                  <Input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                    Department
                  </label>
                  <Input
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                    Academic Year
                  </label>
                  <Select value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">Bio</label>
                <Textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                    Skills (comma-separated)
                  </label>
                  <Input
                    value={skillsRaw}
                    onChange={(e) => setSkillsRaw(e.target.value)}
                    placeholder="React, Python, Figma..."
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#E7E0D6]">
                    Interests (comma-separated)
                  </label>
                  <Input
                    value={interestsRaw}
                    onChange={(e) => setInterestsRaw(e.target.value)}
                    placeholder="Hackathons, Robotics, Design..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="secondary">
                  <Check className="h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            </form>
          )}

          {/* Skills, Interests & Clubs */}
          <div className="mt-6 grid gap-4 border-t border-[rgba(255,213,79,0.12)] pt-5 md:grid-cols-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                Skills
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {currentUser.skills.length === 0 ? (
                  <span className="text-xs text-[#958B83]">No skills added yet</span>
                ) : (
                  currentUser.skills.map((skill) => (
                    <Badge key={skill} variant="default">
                      {skill}
                    </Badge>
                  ))
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                Interests
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {currentUser.interests.length === 0 ? (
                  <span className="text-xs text-[#958B83]">No interests added yet</span>
                ) : (
                  currentUser.interests.map((interest) => (
                    <Badge key={interest} variant="emerald">
                      {interest}
                    </Badge>
                  ))
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#958B83]">
                Clubs & Chapters ({myClubs.length})
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {myClubs.length === 0 ? (
                  <Link to="/clubs" className="text-xs text-[#FFD54F] hover:underline">
                    Explore clubs to join →
                  </Link>
                ) : (
                  myClubs.map((club) => (
                    <Link key={club.id} to={`/clubs/${club.id}`}>
                      <Badge variant="outline" className="hover:border-indigo-300">
                        <Building2 className="h-3 w-3" />
                        {club.name}
                      </Badge>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#958B83]">
              <Lightbulb className="h-3.5 w-3.5 text-[#FFD54F]" />
              Ideas Submitted
            </p>
            <p className="mt-1 text-2xl font-bold text-[#FFF8EC]">{myIdeas.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#958B83]">
              <FolderKanban className="h-3.5 w-3.5 text-[#059669]" />
              Projects Created / Joined
            </p>
            <p className="mt-1 text-2xl font-bold text-[#FFF8EC]">{myProjects.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#958B83]">
              <BookOpen className="h-3.5 w-3.5 text-[#FFD54F]" />
              Experiences Shared
            </p>
            <p className="mt-1 text-2xl font-bold text-[#FFF8EC]">{myExperiences.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#958B83]">
              <MessageSquare className="h-3.5 w-3.5 text-[#059669]" />
              Discussions & Replies
            </p>
            <p className="mt-1 text-2xl font-bold text-[#FFF8EC]">
              {myDiscussions.length + myCommentCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Contributions Lists */}
      <div className="space-y-8">
        {myIdeas.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#FFF8EC]">Ideas Submitted</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {myIdeas.map((idea) => (
                <IdeaCard key={idea.id} idea={idea} />
              ))}
            </div>
          </section>
        )}

        {myProjects.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#FFF8EC]">Projects Created or Joined</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {myProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </section>
        )}

        {myExperiences.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#FFF8EC]">Event Experiences Shared</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {myExperiences.map((exp) => (
                <ExperienceCard key={exp.id} experience={exp} />
              ))}
            </div>
          </section>
        )}

        {myDiscussions.length > 0 && (
          <section className="space-y-3">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Discussions Started</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {myDiscussions.map((disc) => (
                  <DiscussionCard key={disc.id} discussion={disc} />
                ))}
              </CardContent>
            </Card>
          </section>
        )}
      </div>

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Restore demo campus data?"
        description="This resets local edits and restores the default REBUILT sample posts, clubs, and student accounts."
        confirmLabel="Restore Demo Data"
        onConfirm={resetDemoData}
      />
    </div>
  )
}

