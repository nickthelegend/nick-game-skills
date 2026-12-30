// Single-player frame adapter. Replay and server code can step by tick directly.
export function fixedClock(step, hz = 60, maxSteps = 8) {
  if (!Number.isFinite(hz) || hz <= 0 || !Number.isInteger(maxSteps) || maxSteps < 1) {
    throw new RangeError('Invalid tick settings')
  }
  let tick = 0
  let phase = 0
  return {
    // On focus change discard the partial tick. Reset the caller's wall clock too.
    resync() { phase = 0 },
    advance(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Invalid elapsed time')
      phase += seconds * hz
      const due = Math.floor(phase + 1e-9) // tolerate a fraction of a nanosecond of drift
      phase = Math.max(0, phase - due)
      const count = Math.min(due, maxSteps)
      for (let i = 0; i < count; i++) step(1 / hz, tick++)
      return { tick, alpha: phase, dropped: due - count }
    },
  }
}
