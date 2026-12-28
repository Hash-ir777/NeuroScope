import { useCallback, useEffect, useRef, useState } from 'react'
import type { Activation } from '../engine/activations'
import { makeDataset, type Dataset, type Point } from '../engine/datasets'
import { DEFAULT_HIDDEN, MLP, MODEL_SEED, type Metrics } from '../engine/mlp'

export const DATA_SEED = 42
export const SAMPLE_COUNT = 240
const DEFAULT_RATE = 0.08
const HISTORY_LIMIT = 480
const UI_INTERVAL = 90
const BOUNDARY_INTERVAL = 170

export type Settings = { dataset: Dataset; activation: Activation; hidden: number[] }
const defaults: Settings = { dataset: 'xor', activation: 'tanh', hidden: DEFAULT_HIDDEN }

function newSession(settings: Settings, seed: number, generation = 0, points = makeDataset(settings.dataset, SAMPLE_COUNT, DATA_SEED)) {
  const model = new MLP(settings.hidden, settings.activation, seed)
  const metrics = model.measure(points, 0)
  return { model, points, generation, history: [metrics], metrics }
}

export function useTraining() {
  const session = useRef<ReturnType<typeof newSession> | null>(null)
  session.current ??= newSession(defaults, MODEL_SEED)
  const [settings, setSettings] = useState(defaults)
  const [seed, setSeed] = useState(MODEL_SEED)
  const rateRef = useRef(DEFAULT_RATE)
  const [rate, setRate] = useState(DEFAULT_RATE)
  const [running, setRunning] = useState(false)
  const [view, setView] = useState(() => {
    const model = session.current!.model.snapshot()
    return { ...session.current!, model, revision: 0, boundaryView: { model, revision: 0 } }
  })
  const lastBoundary = useRef(-Infinity)
  const frame = useRef<number | null>(null)
  const active = useRef(false)
  const runEpoch = useCallback(() => {
    const current = session.current!
    current.model.trainEpoch(current.points, rateRef.current)
    current.metrics = current.model.measure(current.points, current.metrics.epoch + 1)
    if (current.history.length >= HISTORY_LIMIT) {
      current.history = current.history.filter((_, index) => index % 2 === 0)
    }
    current.history.push(current.metrics)
  }, [])

  const publish = useCallback((forceBoundary = true) => {
    const current = session.current!
    const snapshot = { ...current, model: current.model.snapshot(), history: current.history.slice() }
    const now = performance.now()
    const updateBoundary = forceBoundary || now - lastBoundary.current >= BOUNDARY_INTERVAL
    if (updateBoundary) lastBoundary.current = now
    setView(previous => {
      const revision = previous.revision + 1
      return {
        ...snapshot, revision,
        boundaryView: updateBoundary ? { model: snapshot.model, revision } : previous.boundaryView,
      }
    })
  }, [])

  const stopLoop = useCallback(() => {
    active.current = false
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
  }, [])

  useEffect(() => stopLoop, [stopLoop])

  const pause = () => {
    stopLoop()
    setRunning(false)
    publish()
  }

  const play = () => {
    if (active.current) return
    active.current = true
    setRunning(true)
    let lastPublished = -Infinity
    const tick = (time: number) => {
      if (!active.current) return
      runEpoch()
      if (time - lastPublished >= UI_INTERVAL) {
        publish(false)
        lastPublished = time
      }
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  const step = () => {
    if (active.current) return
    runEpoch()
    publish()
  }

  const restart = (next: Settings, nextSeed = seed) => {
    stopLoop()
    setRunning(false)
    const points = next.dataset === settings.dataset ? session.current!.points : undefined
    session.current = newSession(next, nextSeed, session.current!.generation + 1, points)
    setSeed(nextSeed)
    setSettings(next)
    publish()
  }

  const changeRate = (value: number) => {
    rateRef.current = value
    setRate(value)
  }

  const resetSession = () => {
    changeRate(DEFAULT_RATE)
    restart(defaults, MODEL_SEED)
  }

  return {
    ...view, settings, seed, rate, running, play, pause, step, changeRate, restart,
    resetWeights: () => restart(settings, seed + 1),
    resetSession,
  }
}

export type Training = ReturnType<typeof useTraining>
