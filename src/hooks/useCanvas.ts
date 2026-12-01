import { useEffect, useRef, useState } from 'react'

export function useCanvas(draw: (context: CanvasRenderingContext2D, width: number, height: number) => void) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0, pixelRatio: 1 })

  useEffect(() => {
    const canvas = ref.current!
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect()
      const pixelRatio = window.devicePixelRatio || 1
      setSize(previous => previous.width === width && previous.height === height && previous.pixelRatio === pixelRatio
        ? previous : { width, height, pixelRatio })
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    window.addEventListener('resize', resize)
    resize()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', resize)
    }
  }, [])

  useEffect(() => {
    const { width, height, pixelRatio } = size
    if (!width || !height) return
    const frame = requestAnimationFrame(() => {
      const canvas = ref.current!
      const physicalWidth = Math.round(width * pixelRatio)
      const physicalHeight = Math.round(height * pixelRatio)
      if (canvas.width !== physicalWidth) canvas.width = physicalWidth
      if (canvas.height !== physicalHeight) canvas.height = physicalHeight
      const context = canvas.getContext('2d')
      if (!context) return
      context.setTransform(physicalWidth / width, 0, 0, physicalHeight / height, 0, 0)
      context.clearRect(0, 0, width, height)
      draw(context, width, height)
    })
    return () => cancelAnimationFrame(frame)
  }, [size, draw])

  return { ref, ...size }
}
