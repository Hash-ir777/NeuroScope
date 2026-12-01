import { ChevronDown, Database, Layers3, Minus, Plus, RotateCcw, SlidersHorizontal, Workflow } from 'lucide-react'
import { activations, type Activation } from '../engine/activations'
import { datasetDetails, type Dataset } from '../engine/datasets'
import { MAX_LAYERS, MAX_NEURONS } from '../engine/mlp'
import type { Training } from '../hooks/useTraining'

const names: Record<Activation, string> = { tanh: 'Tanh', relu: 'ReLU', sigmoid: 'Sigmoid', linear: 'Linear' }

export default function ControlPanel({ training, onResetSession }: {
  training: Training; onResetSession: () => void
}) {
  const { settings, running, rate, seed, restart, changeRate, resetWeights } = training
  const setHidden = (hidden: number[]) => restart({ ...settings, hidden })
  return <aside className="panel settings">
    <div className="panel-header">
      <div className="heading-icon"><SlidersHorizontal size={16} /></div>
      <h2>Configuration</h2>
    </div>
    <fieldset disabled={running} className="settings-group">
      <legend><Database size={15} /> Dataset</legend>
      <div className="select-wrap">
        <select aria-label="Dataset" value={settings.dataset} onChange={event => restart({ ...settings, dataset: event.target.value as Dataset })}>
          {Object.entries(datasetDetails).map(([key, dataset]) => <option key={key} value={key}>{dataset.name}</option>)}
        </select>
        <ChevronDown size={15} />
      </div>
      <p>{datasetDetails[settings.dataset].description}</p>
      <span className="settings-meta">{training.points.length} samples · 2 classes</span>
    </fieldset>
    <div className="settings-group">
      <h3><Workflow size={15} /> Training parameters</h3>
      <label className="rate-label" htmlFor="rate">Learning rate <output htmlFor="rate">{rate.toFixed(3)}</output></label>
      <input id="rate" type="range" min="0.005" max="0.2" step="0.005" value={rate}
        style={{ backgroundSize: `${(rate - 0.005) / 0.195 * 100}% 100%` }}
        onChange={event => changeRate(event.target.valueAsNumber)} />
      <div className="range-labels"><span>0.005</span><span>0.200</span></div>
      <label className="field-label" htmlFor="activation">Hidden activation</label>
      <div className="select-wrap">
        <select id="activation" disabled={running} value={settings.activation}
          onChange={event => restart({ ...settings, activation: event.target.value as Activation })}>
          {Object.keys(activations).map(key => <option key={key} value={key}>{names[key as Activation]}</option>)}
        </select>
        <ChevronDown size={15} />
      </div>
    </div>
    <fieldset disabled={running} className="settings-group">
      <legend><Layers3 size={15} /> Hidden layers</legend>
      <div className="layer-list">
        {settings.hidden.map((count, index) => <div className="layer-control" key={index}>
          <span>Layer {index + 1}</span>
          <div className="number-control">
            <button className="icon-button" aria-label={`Decrease layer ${index + 1} neurons`} disabled={count === 1}
              onClick={() => setHidden(settings.hidden.map((value, layer) => layer === index ? value - 1 : value))}><Minus size={13} /></button>
            <output aria-label={`Layer ${index + 1} neurons`}>{count}</output>
            <button className="icon-button" aria-label={`Increase layer ${index + 1} neurons`} disabled={count === MAX_NEURONS}
              onClick={() => setHidden(settings.hidden.map((value, layer) => layer === index ? value + 1 : value))}><Plus size={13} /></button>
          </div>
        </div>)}
      </div>
      <div className="layer-buttons">
        <button className="button small" disabled={settings.hidden.length === MAX_LAYERS} onClick={() => setHidden([...settings.hidden, 6])}><Plus size={14} /> Add layer</button>
        <button className="button small" disabled={settings.hidden.length === 1} onClick={() => setHidden(settings.hidden.slice(0, -1))}><Minus size={14} /> Remove</button>
      </div>
    </fieldset>
    <div className="settings-group reset-group">
      <div className="seed"><span>Weight seed</span><span>{seed}</span></div>
      <button className="button reset" onClick={resetWeights} title="Keep configuration and samples, initialize new parameters, and clear history"><RotateCcw size={14} /> Reset weights</button>
      <button className="button reset session-reset" onClick={onResetSession} title="Restore default settings, sample, seed, and training history">Reset session</button>
      <p>Reset weights keeps your settings. Reset session restores defaults.</p>
    </div>
  </aside>
}
