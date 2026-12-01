export type Point = { x: number; y: number; label: 0 | 1 }

export const datasetDetails = {
  xor: { name: 'XOR', description: 'Opposite quadrants share a class.' },
  circles: { name: 'Concentric circles', description: 'An inner ring sits inside an outer ring.' },
  gaussian: { name: 'Gaussian clusters', description: 'Two overlapping clouds follow Gaussian noise.' },
  spirals: { name: 'Interleaving spirals', description: 'Two winding arms curve around each other.' },
}

export type Dataset = keyof typeof datasetDetails

export function randomFrom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = Math.imul(state ^ (state >>> 15), state | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export function makeDataset(kind: Dataset, count = 240, seed = 42): Point[] {
  const random = randomFrom(seed)
  const noise = () => 2 * random() - 1
  const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
  const clamp = (value: number) => Math.max(-1, Math.min(1, value))
  return Array.from({ length: count }, (_, index) => {
    const label = (index % 2) as Point['label']
    if (kind === 'xor') {
      const sign = random() < 0.5 ? -1 : 1
      return { x: sign * (0.18 + 0.72 * random()), y: sign * (label ? -1 : 1) * (0.18 + 0.72 * random()), label }
    }
    if (kind === 'gaussian') {
      const side = label ? 1 : -1
      return { x: clamp(side * 0.44 + 0.19 * normal()), y: clamp(side * 0.28 + 0.22 * normal()), label }
    }
    const progress = random()
    const angle = kind === 'spirals' ? progress * 2.7 * Math.PI + label * Math.PI : random() * 2 * Math.PI
    const radius = kind === 'spirals' ? 0.12 + 0.77 * progress : (label ? 0.76 : 0.33) + 0.08 * noise()
    return { x: radius * Math.cos(angle) + 0.026 * noise(), y: radius * Math.sin(angle) + 0.026 * noise(), label }
  })
}
