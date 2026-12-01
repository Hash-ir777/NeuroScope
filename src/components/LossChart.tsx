import { useState, useId } from 'react'
import { ChartNoAxesCombined } from 'lucide-react'
import type { Metrics } from '../engine/mlp'

const width = 620
const height = 190
const left = 42
const right = 14
const top = 14
const bottom = 35

export default function LossChart({ history }: { history: Metrics[] }) {
  const [series, setSeries] = useState<'loss' | 'accuracy'>('loss')
  const gradient = useId()
  const epoch = history.at(-1)!.epoch
  const end = Math.max(4, Math.ceil(epoch / 4) * 4)
  const ceiling = series === 'accuracy' ? 1 : Math.max(0.2, Math.ceil(Math.max(...history.map(point => point.loss)) * 5) / 5)
  const x = (value: number) => left + (width - left - right) * value / end
  const y = (value: number) => height - bottom - (height - top - bottom) * value / ceiling
  const coordinates = history.map(point => `${x(point.epoch)},${y(point[series])}`).join(' ')
  const last = history.at(-1)!
  const color = series === 'loss' ? '#a5a0ff' : '#80d8b4'
  const ticks = [0, 1, 2, 3, 4]

  return <section className="panel history-panel">
    <div className="panel-header">
      <div className="heading-icon"><ChartNoAxesCombined size={16} /></div>
      <h2>Training history</h2>
      <div className="series-toggle" role="group" aria-label="Metric to chart">
        <button aria-pressed={series === 'loss'} onClick={() => setSeries('loss')}>Loss</button>
        <button aria-pressed={series === 'accuracy'} onClick={() => setSeries('accuracy')}>Accuracy</button>
      </div>
    </div>
    <div className="chart-wrap">
      <div className="chart-label">{series === 'loss' ? 'Binary cross-entropy' : 'Training accuracy'}</div>
      <svg className="history-chart" viewBox={`0 0 ${width} ${height}`} role="img"
        aria-label={`${series === 'loss' ? 'Loss' : 'Accuracy'} by epoch, current epoch ${epoch}, latest value ${series === 'loss' ? last.loss.toFixed(4) : `${(last.accuracy * 100).toFixed(1)}%`}`}>
        <defs><linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".26" /><stop offset="1" stopColor={color} stopOpacity=".015" />
        </linearGradient></defs>
        {ticks.map(tick => {
          const value = ceiling * tick / 4
          const position = y(value)
          return <g key={tick}>
            <line x1={left} x2={width - right} y1={position} y2={position} />
            <text x={left - 8} y={position + 4} textAnchor="end">{series === 'loss' ? value.toFixed(2) : `${Math.round(value * 100)}%`}</text>
          </g>
        })}
        {ticks.map(tick => <text key={tick} x={x(end * tick / 4)} y={height - 17} textAnchor="middle">{end * tick / 4}</text>)}
        {history.length > 1 && <polygon points={`${x(0)},${y(0)} ${coordinates} ${x(epoch)},${y(0)}`} fill={`url(#${gradient})`} />}
        <polyline points={coordinates} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <circle cx={x(last.epoch)} cy={y(last[series])} r="3.5" fill={color} />
        <text x={(width + left - right) / 2} y={height - 2} textAnchor="middle">Epoch</text>
      </svg>
    </div>
  </section>
}
