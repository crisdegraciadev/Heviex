import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import OptionsSheet from '@/components/OptionsSheet'
import Segmented from '@/components/Segmented'
import { Button } from '@/components/ui/button'
import { METRICS, RANGES, routineProgress, type Metric, type Range } from '@/features/routines/progress'
import { useWorkouts } from '@/features/workout/queries'
import { formatNumber } from '@/lib/format'

const H = 160 // plot height
const PAD = { top: 12, right: 8, bottom: 22, left: 40 } // room for the y labels and the x dates

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

// Routine progress: volume / reps / duration per workout, over 3 months / 1 year / always.
// One series in the accent, so no legend; tap or drag over the plot to read a point
export default function RoutineProgress({ routineId }: { routineId: string }) {
  const { data: workouts = [] } = useWorkouts()
  const [metric, setMetric] = useState<Metric>('volume')
  const [range, setRange] = useState<Range>('quarter')
  const [active, setActive] = useState<number | null>(null)
  const [picking, setPicking] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(340)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth || 340))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const points = routineProgress(workouts, routineId, metric, range)
  const unit = METRICS.find((m) => m.value === metric)!.unit
  // a line shows change, so the scale fits the data (no zero baseline) with some air above and below
  const values = points.map((p) => p.value)
  const pad = Math.max((Math.max(...values) - Math.min(...values)) * 0.2, 1)
  const lo = Math.max(0, Math.min(...values) - pad)
  const hi = Math.max(...values) + pad
  const plotW = width - PAD.left - PAD.right
  const x = (i: number) => PAD.left + (points.length === 1 ? plotW / 2 : (i / (points.length - 1)) * plotW)
  const y = (v: number) => PAD.top + (1 - (v - lo) / (hi - lo)) * (H - PAD.top - PAD.bottom)
  const last = points.at(-1)
  const shown = active != null ? points[active] : last
  const change = points.length > 1 ? Math.round(((last!.value - points[0].value) / (points[0].value || 1)) * 100) : null

  function pick(e: React.PointerEvent<SVGSVGElement>) {
    if (points.length === 0) return
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left
    const i = points.length === 1 ? 0 : Math.round(((px - PAD.left) / plotW) * (points.length - 1))
    setActive(Math.min(points.length - 1, Math.max(0, i)))
  }

  return (
    <section aria-label="Progreso de la rutina" className="space-y-group">
      <div className="flex items-start justify-between gap-group">
        {shown ? (
          <div>
            <p className="font-mono text-body font-bold tabular-nums">
              {formatNumber(shown.value)} <span className="text-muted-foreground text-label uppercase">{unit}</span>
            </p>
            <p className="text-muted-foreground mt-stack font-mono text-label uppercase">
              {active != null || change == null
                ? shortDate(shown.date)
                : `${change >= 0 ? '+' : ''}${change} % desde ${shortDate(points[0].date)}`}
            </p>
          </div>
        ) : (
          <p className="text-muted-foreground text-small">Aún no has hecho esta rutina en este periodo. Aquí verás cómo progresas.</p>
        )}
        {/* period: a choice in a sheet, next to the figure it changes */}
        <Button
          variant="outline"
          size="lg"
          className="shrink-0 font-mono text-control uppercase"
          aria-label="Periodo"
          onClick={() => setPicking(true)}
        >
          {RANGES.find((r) => r.value === range)!.label} <ChevronDown />
        </Button>
      </div>

      <div ref={box} className="relative">
        {points.length > 0 && (
          <svg
            width={width}
            height={H}
            role="img"
            aria-label={`${METRICS.find((m) => m.value === metric)!.label} por entreno`}
            className="block touch-none select-none"
            onPointerDown={pick}
            onPointerMove={(e) => (e.buttons || e.pointerType === 'mouse' ? pick(e) : undefined)}
            onPointerLeave={() => setActive(null)}
          >
            {/* recessive grid: bottom, middle and top of the scale, labelled on the left */}
            {[lo, (lo + hi) / 2, hi].map((v) => (
              <g key={v}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(v)} y2={y(v)} className="stroke-border" strokeWidth={1} />
                <text x={PAD.left - 6} y={y(v)} dy="0.32em" textAnchor="end" className="fill-muted-foreground font-mono text-micro">
                  {formatNumber(Math.round(v))}
                </text>
              </g>
            ))}
            <text
              x={x(0)}
              y={H - 4}
              textAnchor={points.length === 1 ? 'middle' : 'start'}
              className="fill-muted-foreground font-mono text-micro"
            >
              {shortDate(points[0].date)}
            </text>
            {points.length > 1 && (
              <text x={x(points.length - 1)} y={H - 4} textAnchor="end" className="fill-muted-foreground font-mono text-micro">
                {shortDate(last!.date)}
              </text>
            )}
            {active != null && (
              <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={H - PAD.bottom} className="stroke-muted-foreground" strokeWidth={1} />
            )}
            <polyline
              points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')}
              fill="none"
              className="stroke-primary"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {points.map((p, i) => (
              <circle
                key={p.date}
                cx={x(i)}
                cy={y(p.value)}
                r={i === active ? 5 : 4}
                className="fill-primary stroke-background"
                strokeWidth={2}
              />
            ))}
          </svg>
        )}
        {/* the same data as a table, for screen readers */}
        <table className="sr-only">
          <tbody>
            {points.map((p) => (
              <tr key={p.date}>
                <td>{shortDate(p.date)}</td>
                <td>
                  {formatNumber(p.value)} {unit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Segmented label="Métrica" options={METRICS} value={metric} onChange={(m) => (setMetric(m), setActive(null))} />

      <OptionsSheet
        open={picking}
        onOpenChange={setPicking}
        title="Periodo"
        options={RANGES.map((r) => ({ label: r.label, selected: r.value === range, onSelect: () => (setRange(r.value), setActive(null)) }))}
      />
    </section>
  )
}
