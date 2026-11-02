"use client"

import { useCallback, useEffect, useRef, useState } from "react"

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
  }
}

export async function api<T = unknown>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(path, {
    method: init?.method ?? "GET",
    headers: init?.body !== undefined ? { "content-type": "application/json" } : undefined,
    body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `Request failed (${res.status})`)
  return data as T
}

/** PUT a file as the raw request body (used for product photos). */
export async function uploadFile<T = unknown>(path: string, file: Blob): Promise<T> {
  const res = await fetch(path, { method: "PUT", headers: { "content-type": file.type }, body: file, cache: "no-store" })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `Upload failed (${res.status})`)
  return data as T
}

type State<T> ={ path: string | null; data?: T; error?: ApiError }

/**
 * GET `path` on mount (and whenever it changes). Keeps showing the previous data while
 * `reload()` refetches. Pass `null` to skip fetching.
 */
export function useApi<T>(path: string | null, opts?: { refreshMs?: number; keepPolling?: (data: T) => boolean }) {
  const [state, setState] = useState<State<T>>({ path: null })
  const [tick, setTick] = useState(0)
  const refreshMs = opts?.refreshMs
  const keepPolling = useRef(opts?.keepPolling)
  useEffect(() => {
    keepPolling.current = opts?.keepPolling
  })

  useEffect(() => {
    if (!path) return
    let cancelled = false
    let timer: ReturnType<typeof setInterval> | undefined
    const load = () =>
      api<T>(path)
        .then((data) => {
          if (cancelled) return
          setState({ path, data })
          // Stop polling once the caller says the data has reached its final state.
          if (timer && keepPolling.current && !keepPolling.current(data)) clearInterval(timer)
        })
        // A failed background refresh keeps showing the last good data instead of an error screen.
        .catch((e: ApiError) => !cancelled && setState((s) => (s.path === path && s.data !== undefined ? s : { path, error: e })))
    load()
    if (refreshMs) timer = setInterval(load, refreshMs)
    return () => {
      cancelled = true
      if (timer) clearInterval(timer)
    }
  }, [path, tick, refreshMs])

  const current = state.path === path ? state : null
  const reload = useCallback(() => setTick((t) => t + 1), [])
  return {
    data: current?.data,
    error: current?.error,
    loading: path !== null && !current,
    reload,
  }
}
