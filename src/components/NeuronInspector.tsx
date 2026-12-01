import { Crosshair } from 'lucide-react'
import type { Point } from '../engine/datasets'
import type { MLP, Pass } from '../engine/mlp'
import { layerName, type Selection } from './NetworkCanvas'

function signed(value: number) {
  return `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(3)}`
}

export default function NeuronInspector({ model, pass, selection, point, sample }: {
  model: MLP; pass: Pass; selection: Selection; point: Point; sample: number
}) {
  const { layer, neuron } = selection
  const parameters = model.layers[layer - 1]
  const incoming = parameters?.weights[neuron]
  return <section className="panel inspector">
    <div className="panel-header">
      <div className="heading-icon"><Crosshair size={16} /></div>
      <h2>Neuron inspector</h2>
    </div>
    <div className="inspector-body">
      <div className="inspector-selection">
        <strong>{layerName(layer, model.sizes.length - 1)} · Neuron {neuron + 1}</strong>
        <span>Sample {sample + 1} · Class {point.label}</span>
      </div>
      <dl className="inspector-values">
        <div><dt>Activation</dt><dd>{signed(pass.values[layer][neuron])}</dd></div>
        <div><dt>Pre-activation</dt><dd>{parameters ? signed(pass.logits[layer - 1][neuron]) : '—'}</dd></div>
        <div><dt>Bias</dt><dd>{parameters ? signed(parameters.biases[neuron]) : '—'}</dd></div>
      </dl>
      {incoming ? <div className="weights">
        <h3>Incoming weights</h3>
        <div className="weight-list">{incoming.map((weight, index) => (
          <div className="weight" key={index}>
            <span>{layer === 1 ? ['x', 'y'][index] : `n${index + 1}`}</span>
            <span className="weight-track"><span className={weight < 0 ? 'negative' : 'positive'}
              style={{ width: `${Math.min(100, Math.abs(weight) * 55)}%` }} /></span>
            <span>{signed(weight)}</span>
          </div>
        ))}</div>
      </div> : <p className="input-note">Input neurons hold the sample’s x and y coordinates.</p>}
    </div>
  </section>
}
