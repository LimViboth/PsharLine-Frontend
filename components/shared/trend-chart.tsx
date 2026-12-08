"use client"

import { useState } from "react"

import { parseDateOnly } from "@/lib/format"

type Point = { date: string; value: number }

const PLOT_INSET = 4
const PLOT_TOP = PLOT_INSET
const PLOT_BOTTOM = 100 - PLOT_INSET
const shortDate = (d: string) =>
  parseDateOnly(d).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short" })

export function TrendChart({
  data,
  label,
  format,
  className = "h-48",
}: {
  data: Point[]
  label: string
  format: (n: number) => string
  className?: string
}) {
  const [hover, setHover] = useState<number | null>(null)
  const n = data.length
  const max = Math.max(...data.map((d) => d.value), 1)
  const x = (i: number) => (n === 1 ? 50 : (i / (n - 1)) * 100)
  const y = (v: number) => PLOT_BOTTOM - (v / max) * (PLOT_BOTTOM - PLOT_TOP)
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)} ${y(d.value)}`).join(" ")
  const area = `${line} L${x(n - 1)} ${PLOT_BOTTOM} L${x(0)} ${PLOT_BOTTOM} Z`
  const active = hover !== null ? data[hover] : null

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const frac = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1)
    setHover(Math.round(frac * (n - 1)))
  }

  return (
    <div>
      <div className="flex gap-2">
        <div className={`flex w-12 shrink-0 flex-col justify-between text-right text-xs text-muted-foreground tabular-nums ${className}`}>
          <span className="-mt-1.5">{format(max)}</span>
          <span>{format(max / 2)}</span>
          <span className="-mb-1.5">{format(0)}</span>
        </div>

        <div
          className={`relative min-w-0 flex-1 touch-none ${className}`}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label={`${label}, last ${n} days`}
        >
          {[PLOT_TOP, (PLOT_TOP + PLOT_BOTTOM) / 2, PLOT_BOTTOM].map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-border/70" style={{ top: `${t}%` }} />
          ))}

          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible text-primary">
            <path d={area} className="fill-primary/10" />
            <path d={line} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>

          {active && hover !== null && (
            <>
              <div className="absolute inset-y-0 border-l border-foreground/20" style={{ left: `${x(hover)}%` }} />
              <span
                className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary"
                style={{ left: `${x(hover)}%`, top: `${y(active.value)}%` }}
              />
              <div
                className="pointer-events-none absolute z-10 rounded-md border bg-popover px-2.5 py-1.5 text-xs shadow-md"
                style={{
                  left: `${x(hover)}%`,
                  top: 0,
                  transform: `translateX(${hover > n * 0.65 ? "calc(-100% - 10px)" : "10px"})`,
                }}
              >
                <p className="text-muted-foreground">{shortDate(active.date)}</p>
                <p className="font-semibold tabular-nums">{format(active.value)}</p>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="mt-1.5 flex justify-between pl-14 text-xs text-muted-foreground">
        <span>{shortDate(data[0].date)}</span>
        <span>{shortDate(data[Math.floor((n - 1) / 2)].date)}</span>
        <span>{shortDate(data[n - 1].date)}</span>
      </div>

      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.date}>
              <th scope="row">{shortDate(d.date)}</th>
              <td>{format(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
