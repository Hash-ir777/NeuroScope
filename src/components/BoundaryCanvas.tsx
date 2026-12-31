import { memo, useCallback, useRef } from 'react'
import type { MouseEvent } from 'react'
import type { Point } from '../engine/datasets'
import type { MLP } from '../engine/mlp'
import { useCanvas } from '../hooks/useCanvas'

const RESOLUTION = 40

function plot(width: number, height: number) {
  const size = Math.max(1, Math.min(width - 53, height - 37))
  return { size, x: (width - size) / 2 + 8, y: (height - size - 20) / 2 }
}

function BoundaryCanvas({ model, points, sample, revision, generation, onSelect }: {
  model: MLP; points: Point[]; sample: number; revision: number; generation: number; onSelect: (index: number) => void
}) {
  const cache = useRef<{ buffer: HTMLCanvasElement; generation: number; revision: number } | null>(null)
  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const { size, x, y } = plot(width, height)
    const previous = cache.current
    if (!previous || previous.generation !== generation || previous.revision !== revision) {
      const buffer = previous?.buffer ?? document.createElement('canvas')
      if (!previous) buffer.width = buffer.height = RESOLUTION
      const heatmap = buffer.getContext('2d')!
      const image = heatmap.createImageData(RESOLUTION, RESOLUTION)
      const negative = [53, 109, 140]
      const positive = [168, 91, 54]
      for (let row = 0; row < RESOLUTION; row += 1) {
        for (let column = 0; column < RESOLUTION; column += 1) {
          const probability = model.predict(2 * (column + 0.5) / RESOLUTION - 1, 1 - 2 * (row + 0.5) / RESOLUTION)
          const offset = (row * RESOLUTION + column) * 4
          const strength = Math.abs(probability * 2 - 1)
          const target = probability < 0.5 ? negative : positive
          image.data[offset] = 40 + (target[0] - 40) * strength
          image.data[offset + 1] = 51 + (target[1] - 51) * strength
          image.data[offset + 2] = 46 + (target[2] - 46) * strength
          image.data[offset + 3] = 255
        }
      }
      heatmap.putImageData(image, 0, 0)
      cache.current = { buffer, generation, revision }
    }
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(cache.current!.buffer, x, y, size, size)
    ctx.strokeStyle = 'rgba(236,239,234,.22)'
    for (let index = 0; index <= 4; index += 2) {
      const offset = size * index / 4
      ctx.beginPath()
      ctx.moveTo(x + offset, y)
      ctx.lineTo(x + offset, y + size)
      ctx.moveTo(x, y + offset)
      ctx.lineTo(x + size, y + offset)
      ctx.stroke()
    }
    const drawPoint = (point: Point, selected: boolean) => {
      const px = x + (point.x + 1) * size / 2
      const py = y + (1 - point.y) * size / 2
      const radius = selected ? 4.8 : 2.4
      ctx.beginPath()
      if (point.label === 1) ctx.rect(px - radius, py - radius, radius * 2, radius * 2)
      else ctx.arc(px, py, radius, 0, 2 * Math.PI)
      ctx.fillStyle = point.label ? '#fab887' : '#8ac6eb'
      ctx.strokeStyle = selected ? '#ffffff' : '#151816'
      ctx.lineWidth = selected ? 2 : 0.7
      ctx.fill()
      ctx.stroke()
    }
    points.forEach(point => drawPoint(point, false))
    drawPoint(points[sample], true)
    ctx.fillStyle = '#adb8ad'
    ctx.font = '12px ui-monospace, monospace'
    ctx.textAlign = 'center'
    for (const [index, label] of ['−1', '0', '1'].entries()) {
      ctx.fillText(label, x + index * size / 2, y + size + 15)
      ctx.fillText(label, x - 14, y + (2 - index) * size / 2 + 3)
    }
    ctx.fillStyle = '#ecefea'
    ctx.fillText('x', x + size / 2, y + size + 29)
    ctx.fillText('y', x - 30, y + size / 2 + 3)
  }, [model, points, revision, generation, sample])

  const { ref, width, height } = useCanvas(draw)
  const choosePoint = (event: MouseEvent<HTMLCanvasElement>) => {
    const { size, x, y } = plot(width, height)
    const bounds = event.currentTarget.getBoundingClientRect()
    const px = event.clientX - bounds.left - x
    const py = event.clientY - bounds.top - y
    if (px < 0 || px > size || py < 0 || py > size) return
    let nearest = sample
    let distance = 14 ** 2
    points.forEach((point, index) => {
      const squared = (px - (point.x + 1) * size / 2) ** 2 + (py - (1 - point.y) * size / 2) ** 2
      if (squared >= distance) return
      nearest = index
      distance = squared
    })
    onSelect(nearest)
  }

  return <canvas ref={ref} className="boundary-canvas" role="img"
    aria-label="Decision boundary. Color shows class 1 probability. Circles mark class 0 and squares mark class 1. Use the sample buttons to inspect points."
    onClick={choosePoint} />
}

export default memo(BoundaryCanvas)
