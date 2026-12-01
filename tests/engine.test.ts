import { describe, expect, it } from 'vitest'
import { activations, binaryCrossEntropy, sigmoid, type Activation } from '../src/engine/activations'
import { datasetDetails, makeDataset, type Dataset } from '../src/engine/datasets'
import { DEFAULT_HIDDEN, MLP, MODEL_SEED } from '../src/engine/mlp'

// Central differences use a 1e-5 step and a 1e-7 absolute tolerance.
const step = 1e-5
const tolerance = 1e-7
const kinds = Object.keys(activations) as Activation[]
const point = { x: 0.37, y: -0.71, label: 1 } as const

describe('MLP mathematics', () => {
  it('exposes independent forward-pass state with the expected dimensions', () => {
    const model = new MLP(DEFAULT_HIDDEN, 'tanh')
    const pass = model.forward(point.x, point.y)
    const snapshot = structuredClone(pass)
    expect(pass.values.map(row => row.length)).toEqual([2, 6, 6, 1])
    expect(pass.logits.map(row => row.length)).toEqual([6, 6, 1])
    expect(pass.values[0]).toEqual([point.x, point.y])
    expect(pass.probability).toBe(model.predict(point.x, point.y))
    model.predict(-1, 1)
    expect(pass).toEqual(snapshot)
    expect(model.layers.every(layer => layer.biases.every(bias => bias === 0))).toBe(true)
  })

  it('matches a hand-calculated pass through two hidden layers', () => {
    const model = new MLP([1, 1], 'relu')
    model.layers[0] = { weights: [[2, -1]], biases: [-2] }
    model.layers[1] = { weights: [[-2]], biases: [3] }
    model.layers[2] = { weights: [[0.5]], biases: [0.5] }
    const pass = model.forward(0.5, -0.25)
    expect(pass.logits).toEqual([[-0.75], [3], [2]])
    expect(pass.values).toEqual([[0.5, -0.25], [0], [3], [1 / (1 + Math.exp(-2))]])
  })

  it('keeps published predictions stable as training updates the original model', () => {
    const model = new MLP(DEFAULT_HIDDEN, 'tanh')
    const snapshot = model.snapshot()
    const probability = snapshot.predict(point.x, point.y)
    model.trainEpoch(makeDataset('xor'), 0.08)
    expect(model.predict(point.x, point.y)).not.toBe(probability)
    expect(snapshot.predict(point.x, point.y)).toBe(probability)
  })

  it.each(kinds)('checks %s activation derivatives', kind => {
    const { value, slope } = activations[kind]
    for (const z of [-2, -0.4, 0.1, 1.7]) {
      const numeric = (value(z + step) - value(z - step)) / (2 * step)
      expect(Math.abs(slope(z, value(z)) - numeric)).toBeLessThan(tolerance)
    }
    expect(activations.relu.slope(0)).toBe(0)
  })

  it.each(kinds)('checks all %s weights and biases against finite differences', kind => {
    const model = new MLP([3, 2], kind, 19)
    const gradients = model.gradients(point)
    const check = (values: number[], derivatives: number[]) => {
      values.forEach((value, index) => {
        values[index] = value + step
        const upper = model.loss(point)
        values[index] = value - step
        const lower = model.loss(point)
        values[index] = value
        expect(Math.abs(derivatives[index] - (upper - lower) / (2 * step))).toBeLessThan(tolerance)
      })
    }
    model.layers.forEach((layer, index) => {
      check(layer.biases, gradients.layers[index].biases)
      layer.weights.forEach((row, neuron) => check(row, gradients.layers[index].weights[neuron]))
    })
    expect(gradients.deltas.map(row => row.length)).toEqual([3, 2, 1])
  })

  it('updates weights and biases independently of gradient calculation', () => {
    const model = new MLP([3], 'tanh')
    const before = structuredClone(model.layers)
    const gradients = model.gradients(point)
    expect(model.layers).toEqual(before)
    model.applyGradients(gradients, 0.12)
    expect(model.layers[0].weights[0][0]).toBe(before[0].weights[0][0] - 0.12 * gradients.layers[0].weights[0][0])
    expect(model.layers[1].biases[0]).toBe(-0.12 * gradients.layers[1].biases[0])
  })

  it('reproducibly reduces XOR loss and exceeds 95% training accuracy', () => {
    const points = makeDataset('xor', 240, 42)
    const train = () => {
      const model = new MLP(DEFAULT_HIDDEN, 'tanh', MODEL_SEED)
      const initial = model.measure(points, 0)
      for (let epoch = 0; epoch < 70; epoch += 1) model.trainEpoch(points, 0.08)
      return { initial, final: model.measure(points, 70) }
    }
    const result = train()
    expect(result.final.loss).toBeLessThan(result.initial.loss * 0.25)
    expect(result.final.accuracy).toBeGreaterThanOrEqual(0.95)
    expect(train()).toEqual(result)
  })

  it('is stable at extreme logits and retains small confident gradients', () => {
    expect(sigmoid(-1000)).toBe(0)
    expect(sigmoid(1000)).toBe(1)
    expect(binaryCrossEntropy(-1000, 1)).toBe(1000)
    expect(binaryCrossEntropy(1000, 0)).toBe(1000)
    expect(binaryCrossEntropy(1000, 1)).toBe(0)
    expect(binaryCrossEntropy(-1000, 0)).toBe(0)
    expect(binaryCrossEntropy(50, 1)).toBeGreaterThan(0)
    const model = new MLP([2], 'tanh')
    model.layers[1].biases[0] = 50
    expect(model.gradients(point).deltas[1][0]).toBeLessThan(0)
  })
})

it.each(Object.keys(datasetDetails) as Dataset[])('generates deterministic, bounded, balanced %s data', kind => {
  const dataset = makeDataset(kind, 100, 42)
  expect(dataset).toEqual(makeDataset(kind, 100, 42))
  expect(dataset).not.toEqual(makeDataset(kind, 100, 43))
  expect(dataset.filter(point => point.label === 1)).toHaveLength(50)
  expect(dataset.every(({ x, y }) => Math.abs(x) <= 1 && Math.abs(y) <= 1)).toBe(true)
})
