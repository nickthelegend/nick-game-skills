// One looping noise buffer, two filtered sends. No sound until the player starts.
export function foley() {
  let ctx,
    output,
    road,
    air,
    muted = false
  function band(source, type, hz) {
    const filter = ctx.createBiquadFilter(),
      gain = ctx.createGain()
    filter.type = type
    filter.frequency.value = hz
    gain.gain.value = 0
    source.connect(filter).connect(gain).connect(output)
    return gain.gain
  }
  function start() {
    if (muted || !window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      output = ctx.createGain()
      output.gain.value = 0
      output.connect(ctx.destination)
      const source = ctx.createBufferSource()
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      source.buffer = buffer
      source.loop = true
      road = band(source, 'bandpass', 930)
      air = band(source, 'lowpass', 370)
      source.start()
    }
    ctx.resume().catch(() => {})
    output.gain.setTargetAtTime(0.55, ctx.currentTime, 0.02)
  }
  function quiet() {
    if (ctx) output.gain.setTargetAtTime(0, ctx.currentTime, 0.012)
  }
  return {
    start,
    quiet,
    toggle() {
      muted = !muted
      if (muted) quiet()
      return muted
    },
    update({ v, air: inAir }) {
      if (!ctx || muted) return
      const speed = Math.min(1, v / 25)
      road.setTargetAtTime(inAir ? 0 : speed * 0.19, ctx.currentTime, 0.04)
      air.setTargetAtTime(speed * speed * 0.65, ctx.currentTime, 0.09)
    },
  }
}
