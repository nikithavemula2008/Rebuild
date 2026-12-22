/** Largest file accepted before resizing (phone photos are often 3–8 MB). */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024

export class ImageTooLargeError extends Error {
  constructor(fileName: string) {
    super(`"${fileName}" is larger than 10 MB. Please choose a smaller image.`)
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('This file could not be read as an image.'))
    img.src = src
  })
}

/**
 * Shrinks an uploaded image so it fits inside maxSize × maxSize and re-encodes it
 * as JPEG. A 4 MB phone photo becomes roughly 100–200 KB, which keeps browser
 * storage and database rows small.
 */
export async function compressImage(file: File, maxSize = 1280, quality = 0.78): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`"${file.name}" is not an image.`)
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ImageTooLargeError(file.name)
  }
  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await loadImage(objectUrl)
    const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight))
    const width = Math.max(1, Math.round(img.naturalWidth * scale))
    const height = Math.max(1, Math.round(img.naturalHeight * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Your browser could not process this image.')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)
    return canvas.toDataURL('image/jpeg', quality)
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}
