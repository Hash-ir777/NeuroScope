import { useCallback, useRef, type CSSProperties, type KeyboardEvent } from 'react'
import type { MLP, Pass } from '../engine/mlp'
import { useCanvas } from '../hooks/useCanvas'

export type Selection = { layer: number; neuron: number }

export function layerName(layer: number, output: number) {
  if (layer === 0) return 'Input'
  return layer === output ? 'Output' : `Hidden ${layer}`
}

function layout(sizes: number[], width: number, height: number) {
  const pad = width < 450 ? 30 : 53
  const spacing = Math.min(43, (height - 97) / (Math.max(...sizes) - 1 || 1))
  return sizes.map((count, layer) => Array.from({ length: count }, (_, neuron) => ({
    x: pad + (width - 2 * pad) * layer / (sizes.length - 1),
    y: (height + 25) / 2 + (neuron - (count - 1) / 2) * spacing,
  })))
}

function tone(value: number) {
  return Math.abs(value) < 0.025 ? '157,167,159' : value < 0 ? '138,198,235' : '250,184,135'
}

export default function NetworkCanvas({ model, pass, selection, onSelect }: {
  model: MLP; pass: Pass; selection: Selection; onSelect: (selection: Selection) => void
}) {
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const positions = layout(model.sizes, width, height)
    const radius = Math.max(...model.sizes) > 8 ? 8 : width < 520 ? 11 : 13
    const maxWeight = Math.max(1, ...model.layers.flatMap(({ weights }) => weights.flat().map(Math.abs)))
    model.layers.forEach(({ weights }, layer) => {
      weights.forEach((row, neuron) => row.forEach((weight, input) => {
        const from = positions[layer][input]
        const to = positions[layer + 1][neuron]
        const strength = Math.abs(weight) / maxWeight
        const selected = (layer + 1 === selection.layer && neuron === selection.neuron) ||
          (layer === selection.layer && input === selection.neuron)
        ctx.beginPath()
        ctx.moveTo(from.x, from.y)
        ctx.bezierCurveTo((from.x + to.x) / 2, from.y, (from.x + to.x) / 2, to.y, to.x, to.y)
        ctx.strokeStyle = `rgba(${tone(weight)},${(selected ? 0.32 : 0.09) + strength * 0.51})`
        ctx.setLineDash(Math.abs(weight) < 0.025 ? [1, 3] : weight < 0 ? [4, 3] : [])
        ctx.lineWidth = 0.65 + strength * 2.8
        ctx.stroke()
      }))
    })
    ctx.setLineDash([])
    positions.forEach((layerNodes, layer) => {
      const output = layer === positions.length - 1
      ctx.textAlign = 'center'
      ctx.fillStyle = '#dce3db'
      ctx.font = '600 11px system-ui, sans-serif'
      const label = width < 455 && model.sizes.length > 4 ? layerName(layer, positions.length - 1).replace('Hidden ', 'H') : layerName(layer, positions.length - 1)
      ctx.fillText(label, layerNodes[0].x, 25)
      ctx.fillStyle = '#adb8ad'
      ctx.font = '10px ui-monospace, monospace'
      ctx.fillText(output ? 'sigmoid' : layer === 0 ? 'x, y' : model.activation, layerNodes[0].x, 43)
      layerNodes.forEach(({ x, y }, neuron) => {
        const value = pass.values[layer][neuron]
        const rgb = tone(output ? 2 * value - 1 : value)
        const selected = layer === selection.layer && neuron === selection.neuron
        if (selected) {
          ctx.beginPath()
          ctx.arc(x, y, radius + 5, 0, Math.PI * 2)
          ctx.strokeStyle = '#e1df9a'
          ctx.lineWidth = 1.4
          ctx.stroke()
        }
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, Math.PI * 2)
        ctx.fillStyle = '#171b18'
        ctx.fill()
        ctx.fillStyle = `rgba(${rgb},${0.12 + 0.51 * Math.min(1, Math.abs(output ? 2 * value - 1 : value))})`
        ctx.fill()
        ctx.strokeStyle = `rgba(${rgb},0.83)`
        ctx.lineWidth = 1.4
        ctx.stroke()
        ctx.fillStyle = '#ecefea'
        ctx.textBaseline = 'middle'
        ctx.font = `600 ${radius < 10 ? 8 : 10}px ui-monospace, monospace`
        ctx.fillText(output ? 'ŷ' : layer === 0 ? ['x', 'y'][neuron] : String(neuron + 1), x, y + 0.5)
        ctx.textBaseline = 'alphabetic'
        if (output) {
          ctx.fillStyle = '#ecefea'
          ctx.fillText(value.toFixed(3), x, y + radius + 22)
        }
      })
    })
  }, [model, pass, selection])

  const { ref, width, height } = useCanvas(draw)
  const positions = width ? layout(model.sizes, width, height) : []
  const maxNodes = Math.max(...model.sizes)
  const hitSize = maxNodes > 8 ? 24 : 30
  const navigate = (event: KeyboardEvent<HTMLButtonElement>, layer: number, neuron: number) => {
    const lastLayer = model.sizes.length - 1
    const nextLayer = Math.max(0, Math.min(lastLayer, layer + Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft')))
    const lastNeuron = model.sizes[nextLayer] - 1
    let nextNeuron = neuron
    switch (event.key) {
      case 'ArrowUp': nextNeuron -= 1; break
      case 'ArrowDown': nextNeuron += 1; break
      case 'ArrowLeft':
      case 'ArrowRight': break
      case 'Home': nextNeuron = 0; break
      case 'End': nextNeuron = lastNeuron; break
      default: return
    }
    event.preventDefault()
    nextNeuron = Math.max(0, Math.min(lastNeuron, nextNeuron))
    onSelect({ layer: nextLayer, neuron: nextNeuron })
    buttons.current.get(`${nextLayer}-${nextNeuron}`)?.focus()
  }
  return <div className="network-stage" role="group" aria-label="Network neurons. Use the arrow keys to inspect adjacent neurons."
    style={{ '--node-height': `${(maxNodes - 1) * 25 + 97}px` } as CSSProperties}>
    <canvas ref={ref} aria-hidden="true" />
    {positions.flatMap((nodes, layer) => nodes.map(({ x, y }, neuron) => (
      <button key={`${layer}-${neuron}`} className="neuron-hit" type="button"
        aria-label={`${layerName(layer, model.sizes.length - 1)} neuron ${neuron + 1}`}
        aria-pressed={selection.layer === layer && selection.neuron === neuron}
        tabIndex={selection.layer === layer && selection.neuron === neuron ? 0 : -1}
        ref={element => {
          const key = `${layer}-${neuron}`
          if (element) buttons.current.set(key, element)
          else buttons.current.delete(key)
        }}
        onKeyDown={event => navigate(event, layer, neuron)}
        style={{ left: x, top: y, width: hitSize, height: hitSize }}
        onClick={() => onSelect({ layer, neuron })} />
    )))}
  </div>
}
