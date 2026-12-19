import type { SupabaseClient } from '@supabase/supabase-js'
import type { ExperienceAttachment } from '@/types/campus'

export const AVATAR_BUCKET = 'avatars'
export const ATTACHMENT_BUCKET = 'experience-attachments'

export const isDataUrl = (value: string | undefined | null): value is string =>
  typeof value === 'string' && value.startsWith('data:')

function extensionFor(mime: string): string {
  const sub = mime.split('/')[1]?.split(';')[0] ?? 'bin'
  return sub === 'jpeg' ? 'jpg' : sub.replace(/[^a-z0-9]/gi, '').slice(0, 8) || 'bin'
}

/** Uploads a data: URL into `<bucket>/<userId>/<uuid>.<ext>` and returns its public URL. */
export async function uploadDataUrl(
  client: SupabaseClient,
  bucket: string,
  userId: string,
  dataUrl: string,
): Promise<string> {
  const blob = await (await fetch(dataUrl)).blob()
  const path = `${userId}/${crypto.randomUUID()}.${extensionFor(blob.type)}`
  const { error } = await client.storage.from(bucket).upload(path, blob, {
    contentType: blob.type,
    upsert: false,
  })
  if (error) throw new Error(`Upload failed: ${error.message}`)
  return client.storage.from(bucket).getPublicUrl(path).data.publicUrl
}

/** Replaces any inline (base64) attachment with a Storage URL so rows stay small. */
export async function resolveAttachments(
  client: SupabaseClient,
  userId: string,
  attachments: ExperienceAttachment[],
): Promise<ExperienceAttachment[]> {
  return Promise.all(
    attachments.map(async (att) =>
      isDataUrl(att.url)
        ? { ...att, url: await uploadDataUrl(client, ATTACHMENT_BUCKET, userId, att.url) }
        : att,
    ),
  )
}
