import { useCallback } from 'react'
import type { MLP, Pass } from '../engine/mlp'
import { useCanvas } from '../hooks/useCanvas'

export type Selection = { layer: number; neuron: number }

export function layerName(layer: number, output: number) {
  if (layer === 0) return 'Input'
  return layer === output ? 'Output' : `Hidden ${layer}`
}

function layout(sizes: number[], width: number, height: number) {
  const pad = width < 450 ? 30 : 65
  const spacing = Math.min(39, (height - 103) / (Math.max(...sizes) - 1 || 1))
  return sizes.map((count, layer) => Array.from({ length: count }, (_, neuron) => ({
    x: pad + (width - 2 * pad) * layer / (sizes.length - 1),
    y: (height + 25) / 2 + (neuron - (count - 1) / 2) * spacing,
  })))
}

function tone(value: number) {
  return Math.abs(value) < 0.025 ? '148,163,184' : value < 0 ? '96,165,250' : '251,146,60'
}

export default function NetworkCanvas({ model, pass, selection, onSelect }: {
  model: MLP; pass: Pass; selection: Selection; onSelect: (selection: Selection) => void
}) {
  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const positions = layout(model.sizes, width, height)
    const radius = Math.max(...model.sizes) > 8 ? 8 : width < 520 ? 11 : 13
    model.layers.forEach(({ weights }, layer) => {
      weights.forEach((row, neuron) => row.forEach((weight, input) => {
        const from = positions[layer][input]
        const to = positions[layer + 1][neuron]
        const strength = Math.min(1, Math.abs(weight) / 1.8)
        const selected = (layer + 1 === selection.layer && neuron === selection.neuron) ||
          (layer === selection.layer && input === selection.neuron)
        ctx.beginPath()
        ctx.moveTo(from.x, from.y)
        ctx.bezierCurveTo((from.x + to.x) / 2, from.y, (from.x + to.x) / 2, to.y, to.x, to.y)
        ctx.strokeStyle = `rgba(${tone(weight)},${(selected ? 0.32 : 0.09) + strength * 0.51})`
        ctx.lineWidth = 0.55 + strength * 2.35
        ctx.stroke()
      }))
    })
    positions.forEach((layerNodes, layer) => {
      const output = layer === positions.length - 1
      ctx.textAlign = 'center'
      ctx.fillStyle = '#a7b3ca'
      ctx.font = '600 10px ui-monospace, monospace'
      const label = width < 455 && model.sizes.length > 4 ? layerName(layer, positions.length - 1).replace('Hidden ', 'H') : layerName(layer, positions.length - 1)
      ctx.fillText(label.toUpperCase(), layerNodes[0].x, 25)
      ctx.fillStyle = '#6f7f9b'
      ctx.font = '10px ui-monospace, monospace'
      ctx.fillText(output ? 'sigmoid' : layer === 0 ? 'x, y' : model.activation, layerNodes[0].x, 43)
      layerNodes.forEach(({ x, y }, neuron) => {
        const value = pass.values[layer][neuron]
        const rgb = tone(output ? 2 * value - 1 : value)
        const selected = layer === selection.layer && neuron === selection.neuron
        if (selected) {
          ctx.beginPath()
          ctx.arc(x, y, radius + 5, 0, Math.PI * 2)
          ctx.strokeStyle = '#aaa4ff'
          ctx.lineWidth = 1.4
          ctx.stroke()
        }
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, Math.PI * 2)
        ctx.fillStyle = '#121c30'
        ctx.fill()
        ctx.fillStyle = `rgba(${rgb},${0.12 + 0.51 * Math.min(1, Math.abs(output ? 2 * value - 1 : value))})`
        ctx.fill()
        ctx.strokeStyle = `rgba(${rgb},0.83)`
        ctx.lineWidth = 1.4
        ctx.stroke()
        ctx.fillStyle = '#f0f3fa'
        ctx.textBaseline = 'middle'
        ctx.font = `600 ${radius < 10 ? 8 : 10}px ui-monospace, monospace`
        ctx.fillText(output ? 'ŷ' : layer === 0 ? ['x', 'y'][neuron] : String(neuron + 1), x, y + 0.5)
        ctx.textBaseline = 'alphabetic'
        if (output) {
          ctx.fillStyle = '#c6cffa'
          ctx.fillText(value.toFixed(3), x, y + radius + 22)
        }
      })
    })
  }, [model, pass, selection])

  const { ref, width, height } = useCanvas(draw)
  const positions = width ? layout(model.sizes, width, height) : []
  const hitSize = Math.max(...model.sizes) > 8 ? 18 : 30
  return <div className="network-stage">
    <canvas ref={ref} aria-hidden="true" />
    {positions.flatMap((nodes, layer) => nodes.map(({ x, y }, neuron) => (
      <button key={`${layer}-${neuron}`} className="neuron-hit" type="button"
        aria-label={`${layerName(layer, model.sizes.length - 1)} neuron ${neuron + 1}`}
        aria-pressed={selection.layer === layer && selection.neuron === neuron}
        style={{ left: x, top: y, width: hitSize, height: hitSize }}
        onClick={() => onSelect({ layer, neuron })} />
    )))}
  </div>
}
