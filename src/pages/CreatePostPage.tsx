import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FolderKanban,
  Lightbulb,
  MessageSquare,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { DiscussionForm } from '@/components/create/DiscussionForm'
import { ExperienceForm } from '@/components/create/ExperienceForm'
import { IdeaForm } from '@/components/create/IdeaForm'
import { ProjectForm } from '@/components/create/ProjectForm'
import { Card, CardContent } from '@/components/ui/card'
import { useCampus } from '@/context/campus-context'
import type { PostType } from '@/types/campus'

const POST_OPTIONS: Array<{
  type: PostType
  title: string
  description: string
  highlights: string[]
  icon: typeof Lightbulb
  accent: string
}> = [
  {
    type: 'idea',
    title: 'Idea / Suggestion',
    description:
      'Propose improvements for clubs, chapters, academics, events, or campus infrastructure.',
    highlights: ['Category & status tracking', 'Expected impact', 'Community upvotes'],
    icon: Lightbulb,
    accent: 'bg-[#FFD54F]/12 text-[#FFD54F]',
  },
  {
    type: 'project',
    title: 'Project Collaboration',
    description:
      'Share a technical or interdisciplinary project and recruit teammates with specific skills.',
    highlights: ['Tech stack & required skills', 'Team size & open roles', 'Join requests'],
    icon: FolderKanban,
    accent: 'bg-emerald-50 text-[#059669]',
  },
  {
    type: 'experience',
    title: 'Event Experience',
    description:
      'Document lessons learned, preparation tips, and reflections after attending an event.',
    highlights: ['Learnings & prep tips', 'What went well / improve', 'Photo attachments'],
    icon: BookOpen,
    accent: 'bg-[#FFD54F]/12 text-[#FFD54F]',
  },
  {
    type: 'discussion',
    title: 'Discussion',
    description:
      'Ask a question, share internship opportunities, or start a conversation with peers.',
    highlights: ['Topic categories', 'Threaded replies', 'Resolved status'],
    icon: MessageSquare,
    accent: 'bg-emerald-50 text-[#059669]',
  },
]

export function CreatePostPage() {
  const { currentUser } = useCampus()
  const [searchParams, setSearchParams] = useSearchParams()
  const paramType = searchParams.get('type') as PostType | null
  const [selectedType, setSelectedType] = useState<PostType | null>(
    paramType && ['idea', 'project', 'experience', 'discussion'].includes(paramType)
      ? paramType
      : null,
  )

  const [lastParamType, setLastParamType] = useState(paramType)
  if (paramType !== lastParamType) {
    setLastParamType(paramType)
    if (paramType && ['idea', 'project', 'experience', 'discussion'].includes(paramType)) {
      setSelectedType(paramType)
    }
  }

  const chooseType = (type: PostType) => {
    setSelectedType(type)
    setSearchParams({ type })
  }

  const resetType = () => {
    setSelectedType(null)
    setSearchParams({})
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {!currentUser && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Note: Please sign in using the top-right <strong>Sign In</strong> button before
          publishing so your post is linked to your student profile.
        </div>
      )}

      {!selectedType ? (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#FFF8EC]">
              What would you like to share?
            </h1>
            <p className="mt-1 text-sm text-[#C8C0B8]">
              Choose the post type that best fits your contribution. Each option opens a tailored
              form.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {POST_OPTIONS.map((opt) => {
              const Icon = opt.icon
              return (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => chooseType(opt.type)}
                  className="group text-left"
                >
                  <Card className="h-full transition-all group-hover:border-[#4F46E5] group-hover:shadow-md">
                    <CardContent className="flex h-full flex-col gap-4 p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl ${opt.accent}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <ArrowRight className="h-4 w-4 text-[#958B83] transition-transform group-hover:translate-x-1 group-hover:text-[#FFD54F]" />
                      </div>

                      <div>
                        <h2 className="text-lg font-semibold text-[#FFF8EC] group-hover:text-[#FFD54F]">
                          {opt.title}
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-[#C8C0B8]">
                          {opt.description}
                        </p>
                      </div>

                      <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
                        {opt.highlights.map((h) => (
                          <span
                            key={h}
                            className="rounded-md bg-[#2A1D1B] px-2 py-0.5 text-xs font-medium text-[#C8C0B8]"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <button
            type="button"
            onClick={resetType}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C8C0B8] hover:text-[#FFD54F]"
          >
            <ArrowLeft className="h-4 w-4" />
            Choose a different post type
          </button>

          {selectedType === 'idea' && <IdeaForm onBack={resetType} />}
          {selectedType === 'project' && <ProjectForm onBack={resetType} />}
          {selectedType === 'experience' && <ExperienceForm onBack={resetType} />}
          {selectedType === 'discussion' && <DiscussionForm onBack={resetType} />}
        </div>
      )}
    </div>
  )
}

