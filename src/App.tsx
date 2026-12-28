import { useCallback, useMemo, useState } from 'react'
import { BookOpen, ChevronLeft, ChevronRight, GitFork, Pause, Play, SkipForward } from 'lucide-react'
import BoundaryCanvas from './components/BoundaryCanvas'
import ControlPanel from './components/ControlPanel'
import LossChart from './components/LossChart'
import NetworkCanvas, { type Selection } from './components/NetworkCanvas'
import NeuronInspector from './components/NeuronInspector'
import { useTraining } from './hooks/useTraining'

const initialSelection: Selection = { layer: 1, neuron: 0 }
const lessons = [
  { title: 'Forward propagation', text: 'Each neuron combines its inputs with weights and a bias, then applies an activation. The output sigmoid converts the final score into a class 1 probability.' },
  { title: 'Activation functions', text: 'Tanh, ReLU, and sigmoid let layers learn curved boundaries. Linear hidden layers keep the final decision surface linear.' },
  { title: 'Backpropagation', text: 'The chain rule carries the output error backward through the layers and computes how each weight and bias affects the loss.' },
  { title: 'Gradient descent', text: 'Each shuffled mini-batch nudges the parameters against the average gradient. The learning rate controls the size of each nudge.' },
  { title: 'Decision boundaries', text: 'The boundary is where the model assigns class 1 a probability of 0.5. The heatmap shows confidence, and the plotted samples show their actual labels.' },
]

export default function App() {
  const training = useTraining()
  const { model, points, metrics, history, running, play, pause, step, boundaryView, generation } = training
  const [samplePick, setSamplePick] = useState({ points, index: 0 })
  const [selection, setSelection] = useState(initialSelection)
  const sample = samplePick.points === points ? samplePick.index : 0
  const point = points[sample]
  const neuron = selection.layer < model.sizes.length && selection.neuron < model.sizes[selection.layer] ? selection : initialSelection
  const pass = useMemo(() => model.forward(point.x, point.y), [model, point])
  const selectSample = useCallback((index: number) => {
    setSamplePick({ points, index: (index + points.length) % points.length })
  }, [points])
  const reset = () => {
    training.resetSession()
    selectSample(0)
    setSelection(initialSelection)
  }

  return <>
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand"><GitFork size={19} aria-hidden="true" /><h1>NeuroScope</h1><span>Neural network lab</span></div>
        <a className="guide-link" href="#guide"><BookOpen size={16} aria-hidden="true" /> Field guide</a>
      </div>
    </header>
    <main className="shell">
      <div className="dashboard">
        <ControlPanel training={training} onResetSession={reset} />
        <section className="run-bar" aria-label="Training">
          <div className="training-controls">
            <button className="button primary" onClick={running ? pause : play}>
              {running ? <Pause size={15} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
              {running ? 'Pause' : 'Play'}
            </button>
            <button className="button" onClick={step} disabled={running}><SkipForward size={15} /> Step</button>
            <span className={`status ${running ? 'running' : ''}`} role="status">{running ? 'Training' : metrics.epoch ? 'Paused' : 'Ready'}</span>
          </div>
          <dl className="metrics" aria-label="Training metrics">
            <div><dt>Epoch</dt><dd data-testid="epoch">{metrics.epoch.toLocaleString('en-US')}</dd></div>
            <div><dt>Loss</dt><dd data-testid="loss">{metrics.loss.toFixed(4)}</dd></div>
            <div><dt>Accuracy</dt><dd data-testid="accuracy">{(metrics.accuracy * 100).toFixed(1)}%</dd></div>
          </dl>
        </section>
        <section className="panel network">
          <div className="panel-header">
            <h2>Network</h2>
            <span className="architecture">{model.sizes.join(' → ')}</span>
          </div>
          <NetworkCanvas model={model} pass={pass} selection={neuron} onSelect={setSelection} />
          <div className="network-footer">
            <div className="weight-legend" aria-label="Connection weight legend">
              <span><i className="negative" /> Negative</span>
              <span><i className="neutral" /> Near zero</span>
              <span><i className="positive" /> Positive</span>
            </div>
            <span>Width = weight magnitude</span>
          </div>
        </section>
        <section className="panel boundary">
          <div className="panel-header"><h2>Decision boundary</h2><span className="plot-resolution">40 × 40</span></div>
          <BoundaryCanvas model={boundaryView.model} points={points} sample={sample} revision={boundaryView.revision} generation={generation} onSelect={selectSample} />
          <div className="probability">
            <div className="probability-scale" />
            <div><span>0</span><span>P(class 1)</span><span>1</span></div>
          </div>
          <div className="boundary-legend">
            <span><i className="sample-dot negative" /> Class 0</span>
            <span><i className="sample-dot positive" /> Class 1</span>
          </div>
          <div className="sample-picker">
            <div><strong>Sample {sample + 1}</strong><span>x {point.x.toFixed(2)} · y {point.y.toFixed(2)} · class {point.label}</span></div>
            <button className="icon-button" aria-label="Previous sample" onClick={() => selectSample(sample - 1)}><ChevronLeft size={16} /></button>
            <button className="icon-button" aria-label="Next sample" onClick={() => selectSample(sample + 1)}><ChevronRight size={16} /></button>
          </div>
        </section>
        <LossChart history={history} />
        <NeuronInspector model={model} pass={pass} selection={neuron} point={point} sample={sample} />
      </div>
      <section className="field-guide" id="guide" aria-labelledby="guide-title">
        <h2 id="guide-title">Field guide</h2>
        <div className="lessons">
          {lessons.map(({ title, text }) => <details key={title}><summary>{title}</summary><p>{text}</p></details>)}
        </div>
      </section>
    </main>
  </>
}
