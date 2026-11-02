"use client"

import { useRef, useState } from "react"
import { Camera, LoaderCircle, Trash2 } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { api, uploadFile } from "@/lib/api"
import { ACCEPTED_IMAGES, resizeImage } from "@/lib/image"

type LogoResult = {
  logoUrl: string | null
  bot: { state: "none" | "updated" | "removed" | "failed"; error?: string }
}

/**
 * Upload / replace / remove a store's logo. The server also pushes it to the store's Telegram bot as its
 * profile picture, and the outcome of that is reported here so a Telegram problem is never silent.
 */
export function LogoUploader({
  name,
  url,
  endpoint,
  onChanged,
}: {
  name: string
  url: string | null
  /** PUT uploads, DELETE removes. */
  endpoint: string
  onChanged: () => void
}) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)

  async function run(action: () => Promise<LogoResult>) {
    setError(null)
    setNote(null)
    setBusy(true)
    try {
      const r = await action()
      onChanged()
      if (r.bot.state === "updated") setNote("Saved, and set as the Telegram bot's picture.")
      else if (r.bot.state === "removed") setNote("Removed, including from the Telegram bot.")
      else if (r.bot.state === "failed")
        setError(`Saved, but Telegram didn't accept it for the bot: ${r.bot.error ?? "unknown error"}`)
      else setNote("Saved. It will also become the bot's picture once a Telegram bot is connected.")
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const choose = (file: File | undefined) =>
    file && run(async () => uploadFile<LogoResult>(endpoint, await resizeImage(file, 640, { square: true })))

  return (
    <div className="flex items-center gap-4">
      <Avatar className="size-16 rounded-xl after:rounded-xl">
        {url && <AvatarImage src={url} alt={`${name} logo`} className="rounded-xl" />}
        <AvatarFallback className="rounded-xl bg-primary/15 text-lg font-semibold text-primary">
          {name.slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 space-y-2">
        <input
          ref={fileInput}
          type="file"
          accept={ACCEPTED_IMAGES}
          className="sr-only"
          aria-label="Shop logo"
          onChange={(e) => {
            void choose(e.target.files?.[0])
            e.target.value = ""
          }}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => fileInput.current?.click()}>
            {busy ? <LoaderCircle className="animate-spin" /> : <Camera />} {url ? "Change logo" : "Upload logo"}
          </Button>
          {url && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => run(() => api<LogoResult>(endpoint, { method: "DELETE" }))}
            >
              <Trash2 /> Remove
            </Button>
          )}
        </div>
        {note && <p className="text-xs text-muted-foreground">{note}</p>}
        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
