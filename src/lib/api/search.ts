import type { SupabaseClient } from '@supabase/supabase-js'
import type { PostType } from '@/types/campus'

export interface SearchHit {
  targetType: PostType
  id: string
  title: string
  createdAt: string
}

/** Server-side search across ideas, projects, discussions and experiences (see search_posts() in SQL). */
export async function searchPosts(client: SupabaseClient, query: string, limit = 20): Promise<SearchHit[]> {
  const q = query.trim()
  if (q.length < 2) return []
  const { data, error } = await client.rpc('search_posts', { q, lim: limit })
  if (error) throw new Error(error.message)
  return (data as Array<{ target_type: PostType; id: string; title: string; created_at: string }>).map((r) => ({
    targetType: r.target_type,
    id: r.id,
    title: r.title,
    createdAt: r.created_at,
  }))
}
