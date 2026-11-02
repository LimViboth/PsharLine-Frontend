"use client"

import { useState } from "react"

type Point = { date: string; value: number }

// Plot area is inset a little so the line and the hover dot never clip at the edges.
const TOP = 4
const BOTTOM = 96
const shortDate = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short" })

/**
 * One-series line/area chart with a crosshair + tooltip on hover. Single measure, single axis.
 * `label` names the measure for assistive tech; `format` renders values (axis, tooltip).
 */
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
  const y = (v: number) => BOTTOM - (v / max) * (BOTTOM - TOP)
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)} ${y(d.value)}`).join(" ")
  const area = `${line} L${x(n - 1)} ${BOTTOM} L${x(0)} ${BOTTOM} Z`
  const active = hover !== null ? data[hover] : null

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const frac = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1)
    setHover(Math.round(frac * (n - 1)))
  }

  return (
    <div>
      <div className="flex gap-2">
        {/* Y-axis labels: top, middle, baseline */}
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
          {/* recessive grid */}
          {[TOP, (TOP + BOTTOM) / 2, BOTTOM].map((t) => (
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

      {/* X-axis: first / middle / last */}
      <div className="mt-1.5 flex justify-between pl-14 text-xs text-muted-foreground">
        <span>{shortDate(data[0].date)}</span>
        <span>{shortDate(data[Math.floor((n - 1) / 2)].date)}</span>
        <span>{shortDate(data[n - 1].date)}</span>
      </div>

      {/* Table view of the same data for screen readers */}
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
