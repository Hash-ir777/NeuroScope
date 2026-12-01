export type Activation = 'relu' | 'tanh' | 'sigmoid' | 'linear'

export function sigmoid(z: number): number {
  const e = Math.exp(-Math.abs(z))
  return z >= 0 ? 1 / (1 + e) : e / (1 + e)
}

export const activations = {
  relu: { value: (z: number) => Math.max(0, z), slope: (z: number) => Number(z > 0) },
  tanh: { value: Math.tanh, slope: (_z: number, a: number) => 1 - a * a },
  sigmoid: { value: sigmoid, slope: (z: number) => sigmoid(z) * sigmoid(-z) },
  linear: { value: (z: number) => z, slope: () => 1 },
}

export function binaryCrossEntropy(logit: number, label: 0 | 1): number {
  return Math.max(label === 1 ? -logit : logit, 0) + Math.log1p(Math.exp(-Math.abs(logit)))
}
