// Any image the browser can decode is fine: it is redrawn and re-encoded as JPEG before upload,
// so the server only ever receives a JPEG regardless of what the user picked.
export const ACCEPTED_IMAGES = "image/*"
const MAX_INPUT_BYTES = 15 * 1024 * 1024

/**
 * Shrinks a photo to at most `max` px on its longest side and re-encodes it as JPEG, so uploads stay
 * small (typically 100-300 KB) no matter what the phone camera produced.
 */
export async function resizeImage(file: File, max = 1000, opts: { square?: boolean } = {}): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") throw new Error("Choose a photo (JPEG, PNG, WebP, GIF…).")
  if (file.size > MAX_INPUT_BYTES) throw new Error("That image is too large (15 MB max).")

  let bitmap: ImageBitmap
  try {
    // "from-image" applies the camera's rotation so portrait phone photos aren't sideways.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  } catch {
    throw new Error("Couldn't read that image. Try a JPEG or PNG (iPhone HEIC photos aren't supported by browsers).")
  }
  // `square` crops the largest centred square (for round profile pictures); otherwise keep the aspect ratio.
  const side = Math.min(bitmap.width, bitmap.height)
  const sx = opts.square ? (bitmap.width - side) / 2 : 0
  const sy = opts.square ? (bitmap.height - side) / 2 : 0
  const sw = opts.square ? side : bitmap.width
  const sh = opts.square ? side : bitmap.height
  const scale = Math.min(1, max / Math.max(sw, sh))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(sw * scale)
  canvas.height = Math.round(sh * scale)
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Couldn't process that image.")
  // JPEG has no transparency: paint white first so transparent PNGs don't turn black.
  ctx.fillStyle = "#fff"
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85))
  if (!blob) throw new Error("Couldn't process that image.")
  return blob
}
