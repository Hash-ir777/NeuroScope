import { activations, binaryCrossEntropy, sigmoid, type Activation } from './activations'
import { randomFrom, type Point } from './datasets'

export const DEFAULT_HIDDEN = [6, 6]
export const MAX_LAYERS = 4
export const MAX_NEURONS = 12
export const MODEL_SEED = 17

type Layer = { weights: number[][]; biases: number[] }
export type Pass = { values: number[][]; logits: number[][]; probability: number }
export type Gradients = { layers: Layer[]; deltas: number[][] }
export type Metrics = { epoch: number; loss: number; accuracy: number }

export class MLP {
  readonly layers: Layer[]
  readonly sizes: number[]
  private readonly scratch: Pass
  private readonly shuffle: () => number

  constructor(hidden: number[], readonly activation: Activation, seed = MODEL_SEED) {
    if (!hidden.length || hidden.length > MAX_LAYERS || hidden.some(n => !Number.isInteger(n) || n < 1 || n > MAX_NEURONS)) {
      throw new RangeError('Invalid hidden-layer dimensions')
    }
    const random = randomFrom(seed)
    this.shuffle = randomFrom(seed ^ 0xa341316c)
    this.sizes = [2, ...hidden, 1]
    this.layers = this.sizes.slice(1).map((width, layer) => {
      const inputs = this.sizes[layer]
      const variance = activation === 'relu' && layer < hidden.length ? 2 / inputs : 2 / (inputs + width)
      const bound = Math.sqrt(3 * variance)
      return {
        weights: Array.from({ length: width }, () => Array.from({ length: inputs }, () => (2 * random() - 1) * bound)),
        biases: Array<number>(width).fill(0),
      }
    })
    this.scratch = this.emptyPass()
  }

  snapshot(): MLP {
    const copy = new MLP(this.sizes.slice(1, -1), this.activation)
    this.layers.forEach(({ weights, biases }, index) => {
      copy.layers[index] = { weights: weights.map(row => row.slice()), biases: biases.slice() }
    })
    return copy
  }

  private emptyPass(): Pass {
    return {
      values: this.sizes.map(width => Array<number>(width).fill(0)),
      logits: this.sizes.slice(1).map(width => Array<number>(width).fill(0)),
      probability: 0,
    }
  }

  private evaluate(x: number, y: number, pass: Pass): Pass {
    pass.values[0][0] = x
    pass.values[0][1] = y
    for (let index = 0; index < this.layers.length; index += 1) {
      const { weights, biases } = this.layers[index]
      const incoming = pass.values[index]
      const activate = index === this.layers.length - 1 ? sigmoid : activations[this.activation].value
      for (let neuron = 0; neuron < weights.length; neuron += 1) {
        let z = biases[neuron]
        for (let input = 0; input < incoming.length; input += 1) z += weights[neuron][input] * incoming[input]
        pass.logits[index][neuron] = z
        pass.values[index + 1][neuron] = activate(z)
      }
    }
    pass.probability = pass.values[this.layers.length][0]
    return pass
  }

  forward(x: number, y: number): Pass {
    return this.evaluate(x, y, this.emptyPass())
  }

  predict(x: number, y: number): number {
    return this.evaluate(x, y, this.scratch).probability
  }

  loss(point: Point): number {
    const pass = this.evaluate(point.x, point.y, this.scratch)
    return binaryCrossEntropy(pass.logits[this.layers.length - 1][0], point.label)
  }

  private emptyGradients(): Gradients {
    return {
      layers: this.layers.map(({ weights, biases }) => ({
        weights: weights.map(row => Array<number>(row.length).fill(0)),
        biases: Array<number>(biases.length).fill(0),
      })),
      deltas: this.layers.map(({ biases }) => Array<number>(biases.length).fill(0)),
    }
  }

  private accumulate(point: Point, result: Gradients): void {
    const pass = this.evaluate(point.x, point.y, this.scratch)
    const last = this.layers.length - 1
    for (let index = last; index >= 0; index -= 1) {
      const deltas = result.deltas[index]
      const gradients = result.layers[index]
      for (let neuron = 0; neuron < deltas.length; neuron += 1) {
        if (index === last) {
          const logit = pass.logits[last][0]
          deltas[neuron] = point.label ? -sigmoid(-logit) : pass.probability
        } else {
          let downstream = 0
          const next = this.layers[index + 1].weights
          for (let target = 0; target < next.length; target += 1) {
            downstream += next[target][neuron] * result.deltas[index + 1][target]
          }
          deltas[neuron] = downstream * activations[this.activation].slope(pass.logits[index][neuron], pass.values[index + 1][neuron])
        }
        gradients.biases[neuron] += deltas[neuron]
        for (let input = 0; input < pass.values[index].length; input += 1) {
          gradients.weights[neuron][input] += deltas[neuron] * pass.values[index][input]
        }
      }
    }
  }

  gradients(point: Point): Gradients {
    const gradients = this.emptyGradients()
    this.accumulate(point, gradients)
    return gradients
  }

  applyGradients(gradients: Gradients, rate: number): void {
    this.layers.forEach(({ weights, biases }, index) => {
      const layer = gradients.layers[index]
      for (let neuron = 0; neuron < weights.length; neuron += 1) {
        biases[neuron] -= rate * layer.biases[neuron]
        for (let input = 0; input < weights[neuron].length; input += 1) {
          weights[neuron][input] -= rate * layer.weights[neuron][input]
        }
      }
    })
  }

  *epochBatches(points: Point[], rate: number, batchSize = 12): Generator<void> {
    const order = points.slice()
    for (let index = order.length - 1; index > 0; index -= 1) {
      const other = Math.floor(this.shuffle() * (index + 1))
      const point = order[index]
      order[index] = order[other]
      order[other] = point
    }
    const gradients = this.emptyGradients()
    for (let start = 0; start < order.length; start += batchSize) {
      const end = Math.min(start + batchSize, order.length)
      for (const layer of gradients.layers) {
        layer.biases.fill(0)
        for (const weights of layer.weights) weights.fill(0)
      }
      for (let index = start; index < end; index += 1) this.accumulate(order[index], gradients)
      this.applyGradients(gradients, rate / (end - start))
      yield
    }
  }

  trainEpoch(points: Point[], rate: number): void {
    for (const _ of this.epochBatches(points, rate)) {
      // The browser scheduler can also advance these batches across frames.
    }
  }

  measure(points: Point[], epoch: number): Metrics {
    let loss = 0
    let correct = 0
    for (const point of points) {
      loss += this.loss(point)
      correct += Number(Number(this.scratch.probability >= 0.5) === point.label)
    }
    return { epoch, loss: loss / points.length, accuracy: correct / points.length }
  }
}
