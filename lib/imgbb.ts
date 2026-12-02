export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const

export class ImageUploadError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ImageUploadError"
  }
}

export function validateImageFile(file: File | null): string | null {
  if (!file || file.size === 0) {
    return "Please choose an item image."
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return "Use a JPG, PNG, WEBP or GIF image."
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return "Images must be 5 MB or smaller."
  }

  return null
}

type ImgBBResponse = {
  success?: boolean
  data?: {
    url?: string
    display_url?: string
  }
  error?: {
    message?: string
  }
}

/** Uploads an image buffer to ImgBB and returns the hosted HTTPS URL. */
export async function uploadImageToImgBB(file: File): Promise<string> {
  const apiKey = process.env.IMGBB_API_KEY

  if (!apiKey) {
    throw new ImageUploadError(
      "Image uploads are not configured. Add IMGBB_API_KEY to the server environment."
    )
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const body = new FormData()
  body.set("image", buffer.toString("base64"))
  body.set(
    "name",
    `pizzahub-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "")}`
  )

  let response: Response

  try {
    response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      { method: "POST", body, cache: "no-store" }
    )
  } catch {
    throw new ImageUploadError(
      "The image service could not be reached. Please try again."
    )
  }

  const payload = (await response.json().catch(() => null)) as
    | ImgBBResponse
    | null

  const url = payload?.data?.url ?? payload?.data?.display_url

  if (!response.ok || !payload?.success || !url) {
    throw new ImageUploadError(
      payload?.error?.message ||
        "The image could not be uploaded. Please try a different file."
    )
  }

  return url
}
