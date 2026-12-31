import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Metrics } from '../engine/mlp'

const height = 157
const left = 49
const right = 26
const top = 13
const bottom = 32
const ticks = [0, 1, 2, 3, 4]

export default function LossChart({ history }: { history: Metrics[] }) {
  const [series, setSeries] = useState<'loss' | 'accuracy'>('loss')
  const [width, setWidth] = useState(520)
  const [cursor, setCursor] = useState<number | null>(null)
  const plot = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const element = plot.current!
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(1, Math.round(entry.contentRect.width))))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const last = history.at(-1)!
  const epoch = last.epoch
  const end = Math.max(4, Math.ceil(epoch / 4) * 4)
  const ceiling = series === 'accuracy' ? 1 : Math.max(0.2, Math.ceil(Math.max(...history.map(point => point.loss)) * 5) / 5)
  const x = (value: number) => left + (width - left - right) * value / end
  const y = (value: number) => height - bottom - (height - top - bottom) * value / ceiling
  const coordinates = history.map(point => `${x(point.epoch)},${y(point[series])}`).join(' ')
  const active = history.reduce((closest, point) =>
    Math.abs(point.epoch - (cursor ?? epoch)) < Math.abs(closest.epoch - (cursor ?? epoch)) ? point : closest, last)
  const format = (point: Metrics) => series === 'loss' ? point.loss.toFixed(4) : `${(point.accuracy * 100).toFixed(1)}%`
  const move = (event: PointerEvent<SVGSVGElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    setCursor((event.clientX - bounds.left - left) * end / (width - left - right))
  }
  const navigate = (event: KeyboardEvent<SVGSVGElement>) => {
    const index = history.indexOf(active)
    const lastIndex = history.length - 1
    let next: number
    switch (event.key) {
      case 'ArrowLeft': next = Math.max(0, index - 1); break
      case 'ArrowRight': next = Math.min(lastIndex, index + 1); break
      case 'Home': next = 0; break
      case 'End': next = lastIndex; break
      default: return
    }
    event.preventDefault()
    setCursor(history[next].epoch)
  }

  return <section className="panel history-panel">
    <div className="panel-header">
      <h2>Training history</h2>
      <div className="series-toggle" role="group" aria-label="Metric to chart">
        <button aria-pressed={series === 'loss'} onClick={() => setSeries('loss')}>Loss</button>
        <button aria-pressed={series === 'accuracy'} onClick={() => setSeries('accuracy')}>Accuracy</button>
      </div>
    </div>
    <div className="chart-wrap">
      <div className="chart-label">
        <span>{series === 'loss' ? 'Binary cross-entropy' : 'Training accuracy'}</span>
        <span>Epoch {active.epoch} · {format(active)}</span>
      </div>
      <svg ref={plot} className="history-chart" viewBox={`0 0 ${width} ${height}`} role="img" tabIndex={0}
        aria-label={`${series === 'loss' ? 'Loss' : 'Accuracy'} by epoch. Epoch ${active.epoch}, value ${format(active)}. Use arrow keys to review recorded epochs.`}
        onPointerMove={move} onPointerDown={move} onPointerLeave={() => setCursor(null)} onKeyDown={navigate} onBlur={() => setCursor(null)}>
        {ticks.map(tick => {
          const value = ceiling * tick / 4
          const position = y(value)
          return <g key={tick}>
            {tick % 2 === 0 && <line x1={left} x2={width - right} y1={position} y2={position} />}
            <text x={left - 7} y={position + 4} textAnchor="end">{series === 'loss' ? value.toFixed(2) : `${Math.round(value * 100)}%`}</text>
          </g>
        })}
        {ticks.map(tick => <text key={tick} x={x(end * tick / 4)} y={height - 17} textAnchor="middle">{end * tick / 4}</text>)}
        <polyline className="chart-series" points={coordinates} fill="none" strokeWidth="1.6" strokeLinejoin="round" />
        {cursor !== null && <line className="chart-cursor" x1={x(active.epoch)} x2={x(active.epoch)} y1={top} y2={height - bottom} />}
        <circle className="chart-point" cx={x(active.epoch)} cy={y(active[series])} r="3.5" />
        <text x={(width + left - right) / 2} y={height - 2} textAnchor="middle">Epoch</text>
      </svg>
    </div>
  </section>
}
