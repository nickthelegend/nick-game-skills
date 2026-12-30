// Non-musical collision sounds. The caller owns the context and destination gain.
export function impactBus(context, destination, { cooldown = 0.075, limit = 6 } = {}) {
  const recent = new Map(),
    voices = new Set()
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.14), context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  function hit(id, speed) {
    const now = context.currentTime
    if (context.state !== 'running' || !Number.isFinite(speed) || speed < 0.5) return false
    for (const [key, time] of recent) if (now - time >= cooldown) recent.delete(key)
    if (recent.has(id) || voices.size >= limit) return false
    const force = Math.min(1, speed / 12)
    const source = context.createBufferSource(),
      filter = context.createBiquadFilter(),
      gain = context.createGain()
    source.buffer = buffer
    filter.type = 'lowpass'
    filter.frequency.value = 350 + force * 2700
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.2 * force, now + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.125)
    source.connect(filter).connect(gain).connect(destination)
    source.onended = () => {
      voices.delete(source)
      source.disconnect()
      filter.disconnect()
      gain.disconnect()
    }
    voices.add(source)
    recent.set(id, now)
    source.start(now)
    return true
  }
  function clear() {
    for (const voice of voices) voice.stop()
    voices.clear()
    recent.clear()
  }
  return {
    hit,
    clear,
    get count() {
      return voices.size
    },
  }
}
