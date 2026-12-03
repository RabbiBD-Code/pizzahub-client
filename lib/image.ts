/**
 * Client-side image shrinking.
 *
 * Phone photos are often 4-10 MB. Sent as base64 they grow by ~33% again,
 * which used to push uploads past the server deadline. Downscaling in the
 * browser before the form is submitted keeps the same picture at a fraction
 * of the size, so uploads finish in seconds instead of a minute.
 *
 * Nothing here touches the network and nothing here is secret — it runs in
 * the browser and only re-encodes pixels the user already picked.
 */

/** Longest edge we keep. 1600 px still looks sharp on every screen. */
const MAX_DIMENSION = 1600
/** JPEG quality. 0.82 is visually lossless for photos but far smaller. */
const QUALITY = 0.82
/** Small files are not worth re-encoding. */
const SKIP_BELOW_BYTES = 200 * 1024
/** Big files whose re-encode would not help enough. */
const SKIP_PNG_BELOW_BYTES = 1024 * 1024

/**
 * Returns a smaller version of `file`, or the original file untouched when
 * shrinking is impossible or pointless. Never throws — an image we cannot
 * decode is simply passed through.
 */
export async function compressImageFile(file: File): Promise<File> {
  // Animated GIFs, SVGs and anything exotic would be flattened by re-encoding.
  if (!file.type.startsWith("image/")) return file
  if (file.type === "image/gif") return file
  if (file.size <= SKIP_BELOW_BYTES) return file

  // PNG screenshots of UI stay crisp when re-encoded; photos do not.
  if (file.type === "image/png" && file.size <= SKIP_PNG_BELOW_BYTES) {
    return file
  }

  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(
      1,
      MAX_DIMENSION / Math.max(bitmap.width, bitmap.height)
    )

    // Already small enough — leave it exactly as the user picked it.
    if (scale === 1 && file.type !== "image/png") {
      bitmap.close?.()
      return file
    }

    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))

    const context = canvas.getContext("2d")
    if (!context) {
      bitmap.close?.()
      return file
    }

    // JPEG has no alpha channel, so paint a white backdrop first.
    context.fillStyle = "#ffffff"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close?.()

    // Keep JPEG as JPEG; PNG screenshots become JPEG too once they are big,
    // because that is where the size win is.
    const type = file.type === "image/webp" ? "image/webp" : "image/jpeg"

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, type, QUALITY)
    )

    if (!blob || blob.size === 0) return file
    if (blob.size >= file.size) return file

    const suffix = type === "image/webp" ? "webp" : "jpg"
    const baseName = file.name.replace(/\.[^.]+$/, "") || "image"

    return new File([blob], `${baseName}.${suffix}`, { type })
  } catch {
    // Anything unexpected (unsupported format, out of memory) → original file.
    return file
  }
}

/**
 * Shrinks the chosen file and writes it back onto the `<input type="file">`
 * so the form submits the smaller version. Call this from the input's
 * `onChange`; the preview can then read `event.target.files[0]` as usual.
 */
export async function compressInPlace(
  input: HTMLInputElement
): Promise<File | null> {
  const file = input.files?.[0]
  if (!file) return null

  const smaller = await compressImageFile(file)
  if (smaller === file) return file

  // DataTransfer is the only way to replace `input.files` from script.
  if (typeof DataTransfer === "undefined") return file

  try {
    const transfer = new DataTransfer()
    transfer.items.add(smaller)
    input.files = transfer.files
    return smaller
  } catch {
    return file
  }
}
