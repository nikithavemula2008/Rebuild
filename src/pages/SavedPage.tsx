import { useMemo, useState } from 'react'
import { Bookmark, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  DiscussionCard,
  ExperienceCard,
  IdeaCard,
  ProjectCard,
} from '@/components/shared/PostCards'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { useCampus } from '@/context/campus-context'
import type { PostType } from '@/types/campus'

export function SavedPage() {
  const {
    currentUser,
    bookmarks,
    ideas,
    projects,
    experiences,
    discussions,
    toggleBookmark,
  } = useCampus()

  const [filter, setFilter] = useState<'all' | PostType>('all')
  const [removeTarget, setRemoveTarget] = useState<{ type: PostType; id: string } | null>(null)

  const myBookmarks = useMemo(() => {
    if (!currentUser) return []
    return bookmarks.filter((b) => b.userId === currentUser.id)
  }, [bookmarks, currentUser])

  const savedIdeas = useMemo(
    () =>
      myBookmarks
        .filter((b) => b.targetType === 'idea')
        .map((b) => ideas.find((i) => i.id === b.targetId))
        .filter((i): i is NonNullable<typeof i> => Boolean(i)),
    [myBookmarks, ideas],
  )

  const savedProjects = useMemo(
    () =>
      myBookmarks
        .filter((b) => b.targetType === 'project')
        .map((b) => projects.find((p) => p.id === b.targetId))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [myBookmarks, projects],
  )

  const savedExperiences = useMemo(
    () =>
      myBookmarks
        .filter((b) => b.targetType === 'experience')
        .map((b) => experiences.find((e) => e.id === b.targetId))
        .filter((e): e is NonNullable<typeof e> => Boolean(e)),
    [myBookmarks, experiences],
  )

  const savedDiscussions = useMemo(
    () =>
      myBookmarks
        .filter((b) => b.targetType === 'discussion')
        .map((b) => discussions.find((d) => d.id === b.targetId))
        .filter((d): d is NonNullable<typeof d> => Boolean(d)),
    [myBookmarks, discussions],
  )

  const totalCount =
    savedIdeas.length + savedProjects.length + savedExperiences.length + savedDiscussions.length

  const tabs: Array<{ key: 'all' | PostType; label: string; count: number }> = [
    { key: 'all', label: 'All Saved', count: totalCount },
    { key: 'idea', label: 'Ideas', count: savedIdeas.length },
    { key: 'project', label: 'Projects', count: savedProjects.length },
    { key: 'experience', label: 'Event Experiences', count: savedExperiences.length },
    { key: 'discussion', label: 'Discussions', count: savedDiscussions.length },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#FFF8EC]">Saved Posts</h1>
        <p className="mt-1 text-sm text-[#C8C0B8]">
          Your personal collection of bookmarked ideas, project opportunities, event playbooks, and
          discussions.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              filter === tab.key
                ? 'border-[#4F46E5] bg-[#FFD54F] text-white'
                : 'border-[rgba(255,213,79,0.18)] bg-[#211719] text-[#C8C0B8] hover:bg-[#190B12]'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {!currentUser ? (
        <EmptyState
          icon={Bookmark}
          title="Sign in to view saved posts"
          description="Use the Sign In button in the header to access your personal bookmarks."
        />
      ) : totalCount === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved posts yet"
          description="Bookmark useful hackathon experiences, open projects, or ideas to keep them handy."
          action={
            <Button asChild variant="outline">
              <Link to="/experiences">Explore Event Experiences</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {(filter === 'all' || filter === 'idea') && savedIdeas.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-[#FFF8EC]">
                Saved Ideas ({savedIdeas.length})
              </h2>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {savedIdeas.map((idea) => (
                  <div key={idea.id} className="space-y-2">
                    <IdeaCard idea={idea} />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-xs text-[#958B83] hover:text-red-600"
                      onClick={() => setRemoveTarget({ type: 'idea', id: idea.id })}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove Bookmark
                    </Button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(filter === 'all' || filter === 'project') && savedProjects.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-[#FFF8EC]">
                Saved Projects ({savedProjects.length})
              </h2>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {savedProjects.map((project) => (
                  <div key={project.id} className="space-y-2">
                    <ProjectCard project={project} />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-xs text-[#958B83] hover:text-red-600"
                      onClick={() => setRemoveTarget({ type: 'project', id: project.id })}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove Bookmark
                    </Button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(filter === 'all' || filter === 'experience') && savedExperiences.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-[#FFF8EC]">
                Saved Event Experiences ({savedExperiences.length})
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {savedExperiences.map((exp) => (
                  <div key={exp.id} className="space-y-2">
                    <ExperienceCard experience={exp} />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-xs text-[#958B83] hover:text-red-600"
                      onClick={() => setRemoveTarget({ type: 'experience', id: exp.id })}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove Bookmark
                    </Button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(filter === 'all' || filter === 'discussion') && savedDiscussions.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-[#FFF8EC]">
                Saved Discussions ({savedDiscussions.length})
              </h2>
              <div className="space-y-3">
                {savedDiscussions.map((disc) => (
                  <div key={disc.id} className="space-y-1.5">
                    <DiscussionCard discussion={disc} />
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-[#958B83] hover:text-red-600"
                        onClick={() => setRemoveTarget({ type: 'discussion', id: disc.id })}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove Bookmark
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title="Remove bookmark?"
        description="This post will be removed from your Saved Posts list. You can bookmark it again anytime."
        confirmLabel="Remove"
        onConfirm={() => {
          if (removeTarget) toggleBookmark(removeTarget.type, removeTarget.id)
        }}
      />
    </div>
  )
}

