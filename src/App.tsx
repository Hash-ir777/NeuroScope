import { useMemo, useState } from 'react'
import { Activity, BookOpen, ChevronLeft, ChevronRight, CircleDot, GitFork, Grid2X2, Pause, Play, SkipForward } from 'lucide-react'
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
  const { model, points, metrics, history, running, play, pause, step, revision, generation } = training
  const [samplePick, setSamplePick] = useState({ points, index: 0 })
  const [selection, setSelection] = useState(initialSelection)
  const sample = samplePick.points === points ? samplePick.index : 0
  const point = points[sample]
  const neuron = selection.layer < model.sizes.length && selection.neuron < model.sizes[selection.layer] ? selection : initialSelection
  const pass = useMemo(() => model.forward(point.x, point.y), [model, point])
  const selectSample = (index: number) => setSamplePick({ points, index: (index + points.length) % points.length })
  const reset = () => {
    training.resetSession()
    selectSample(0)
    setSelection(initialSelection)
  }

  return <>
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand"><div className="brand-mark"><GitFork size={23} strokeWidth={1.9} /></div><span>NeuroScope</span></div>
        <a className="guide-link" href="#guide"><BookOpen size={16} /> <span>Field guide</span></a>
      </div>
    </header>
    <main className="shell">
      <section className="intro" aria-labelledby="page-title">
        <div>
          <h1 id="page-title">Neural network lab</h1>
          <p>Train a neural network and see how it learns to classify data.</p>
        </div>
        <div className="training-controls">
          <span className={`status ${running ? 'running' : ''}`} role="status"><span />{running ? 'Training' : metrics.epoch ? 'Paused' : 'Ready'}</span>
          <button className="button" onClick={step} disabled={running}><SkipForward size={16} /> Step</button>
          <button className="button primary" onClick={running ? pause : play}>
            {running ? <Pause size={16} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
            {running ? 'Pause' : 'Play'}
          </button>
        </div>
      </section>

      <div className="dashboard">
        <ControlPanel training={training} onResetSession={reset} />
        <div className="main-column">
          <section className="metrics" aria-label="Training metrics">
            <div><span>Epoch</span><strong data-testid="epoch">{metrics.epoch.toLocaleString('en-US')}</strong></div>
            <div><span>Training loss</span><strong data-testid="loss">{metrics.loss.toFixed(4)}</strong></div>
            <div><span>Training accuracy</span><strong data-testid="accuracy">{(metrics.accuracy * 100).toFixed(1)}<small>%</small></strong></div>
          </section>
          <section className="panel network">
            <div className="panel-header">
              <div className="heading-icon"><Activity size={17} /></div>
              <h2>Network architecture</h2>
              <span className="architecture">{model.sizes.join(' → ')}</span>
            </div>
            <NetworkCanvas model={model} pass={pass} selection={neuron} onSelect={setSelection} />
            <div className="network-footer">
              <div className="weight-legend" aria-label="Connection weight legend">
                <span><i className="negative" /> Negative</span>
                <span><i className="neutral" /> Neutral</span>
                <span><i className="positive" /> Positive</span>
              </div>
              <span>Select a neuron to inspect it</span>
            </div>
          </section>
          <LossChart history={history} />
        </div>
        <div className="right-column">
          <section className="panel boundary">
            <div className="panel-header">
              <div className="heading-icon"><Grid2X2 size={16} /></div>
              <h2>Decision boundary</h2>
            </div>
            <BoundaryCanvas model={model} points={points} sample={sample} running={running} revision={revision} generation={generation} onSelect={selectSample} />
            <div className="probability">
              <div><span>0</span><span>Class 1 probability</span><span>1</span></div>
              <div className="probability-scale" />
            </div>
            <div className="boundary-legend">
              <span><i className="sample-dot negative" /> Class 0</span>
              <span><i className="sample-dot positive" /> Class 1</span>
            </div>
            <div className="sample-picker">
              <CircleDot size={15} />
              <div><strong>Sample {sample + 1}</strong><span> x {point.x.toFixed(2)} · y {point.y.toFixed(2)}</span></div>
              <button className="icon-button" aria-label="Previous sample" onClick={() => selectSample(sample - 1)}><ChevronLeft size={16} /></button>
              <button className="icon-button" aria-label="Next sample" onClick={() => selectSample(sample + 1)}><ChevronRight size={16} /></button>
            </div>
          </section>
          <NeuronInspector model={model} pass={pass} selection={neuron} point={point} sample={sample} />
        </div>
      </div>

      <section className="panel field-guide" id="guide">
        <div className="panel-header"><div className="heading-icon"><BookOpen size={16} /></div><h2>Field guide</h2></div>
        <div className="lessons">
          {lessons.map(({ title, text }) => <details key={title}><summary>{title}</summary><p>{text}</p></details>)}
        </div>
      </section>
      <footer>NeuroScope <span>·</span> A neural network built from scratch in TypeScript</footer>
    </main>
  </>
}
