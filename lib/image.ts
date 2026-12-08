export const ACCEPTED_IMAGES = "image/*"
const MAX_INPUT_BYTES = 15 * 1024 * 1024

export async function resizeImage(file: File, max = 1000, opts: { square?: boolean } = {}): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") throw new Error("Choose a photo, such as a JPEG, PNG, WebP or GIF.")
  if (file.size > MAX_INPUT_BYTES) throw new Error("That image is too large. The limit is 15 MB.")

  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  } catch {
    throw new Error("Couldn't read that image. Try a JPEG or PNG. Browsers don't support iPhone HEIC photos.")
  }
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
  // JPEG has no transparency. Paint white first so transparent PNGs don't turn black.
  ctx.fillStyle = "#fff"
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85))
  if (!blob) throw new Error("Couldn't process that image.")
  return blob
}
