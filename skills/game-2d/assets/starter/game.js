import { HZ, GOAL, FINISH, advance, toggle, newFlight } from './flight.js'
import { createPainter, measure } from './art.js'

const $ = id => document.getElementById(id)
const canvas = $('game'), s = newFlight()
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const params = new URLSearchParams(location.search)
const test = params.get('test') === '1'
const manual = test && params.get('manual') === '1'
const keys = new Set()
let pointer = null, target = null, lastHit = null
let previous = performance.now(), remainder = 0, paint = createPainter(canvas)

// Short sound effects are opt-in. No audio device required to play.
let audio, sound = false
if (!window.AudioContext) $('sound').hidden = true
$('sound').onclick = async () => {
  try {
    audio ??= new AudioContext()
    await audio.resume()
    sound = !sound
    $('sound').setAttribute('aria-pressed', String(sound))
    effect(true)
  } catch { $('sound').hidden = true }
}
function effect(good) {
  if (!sound) return
  const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime
  osc.type = good ? 'sine' : 'triangle'
  osc.frequency.setValueAtTime(good ? 710 : 165,t)
  osc.frequency.exponentialRampToValueAtTime(good ? 1650 : 42,t + .12)
  gain.gain.setValueAtTime(.08,t)
  gain.gain.exponentialRampToValueAtTime(.0001,t + .16)
  osc.connect(gain).connect(audio.destination)
  osc.start(t)
  osc.stop(t + .17)
}

function updateHud() {
  $('score').textContent = s.stars + ' / ' + GOAL
  $('lives').textContent = '♥'.repeat(s.lives) + '♡'.repeat(3 - s.lives)
  $('lives').setAttribute('aria-label', s.lives + ' lives')
}

function render() {
  paint(s, previous / 1000, reduced.matches, lastHit)
  $('route').firstElementChild.style.transform = 'scaleX(' + s.tick / FINISH + ')'
}

function sync() {
  const playing = s.mode === 'playing'
  $('menu').hidden = playing
  $('hud').hidden = $('route').hidden = $('pause').hidden = !playing
  $('menu').classList.toggle('result', s.mode !== 'ready')
  const goal = 'Collect ' + GOAL + ' stars. Avoid the mines.'
  const result = s.stars + (s.stars === 1 ? ' star' : ' stars') + ' collected · ' +
    s.lives + (s.lives === 1 ? ' life' : ' lives') + ' left'
  const [tag, title, message, action] = {
    ready: ['Sunset passage', 'Skylark', goal, 'Start flight'],
    playing: [],
    paused: ['Flight paused','On hold', goal, 'Resume'],
    won: ['Flight complete','Safe landing', result, 'Fly again'],
    lost: ['Flight over', s.lives ? 'Too few stars' : 'Ship down', result, 'Try again']
  }[s.mode]
  if (!playing) {
    $('tag').textContent = tag
    $('title').textContent = title
    $('message').textContent = message
    $('action').textContent = action
  }
  updateHud()
  render()
}

function clearInput() {
  keys.clear()
  pointer = target = null
}
function switchMode(restart = false) {
  clearInput()
  if (restart) s.mode = 'ready'
  toggle(s)
  if (!s.tick) lastHit = null
  remainder = 0
  previous = performance.now()
  sync()
}

$('action').onclick = $('pause').onclick = () => switchMode()
window.addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey) return
  if (['Enter','Space'].includes(e.code) && e.target instanceof HTMLButtonElement) return
  if (!['Enter','Space','Escape','KeyP','KeyR','ArrowUp','ArrowDown','KeyW','KeyS'].includes(e.code)) return
  e.preventDefault()
  if (e.repeat) return
  if (e.code === 'KeyR') return switchMode(true)
  if (e.code === 'Enter' || e.code === 'Space') {
    if (s.mode !== 'playing') switchMode()
  } else if (e.code === 'KeyP' || e.code === 'Escape') {
    if (s.mode === 'playing' || s.mode === 'paused') switchMode()
  } else if (s.mode === 'playing') keys.add(e.code)
})
window.addEventListener('keyup', e => keys.delete(e.code))
function steer(e) {
  if (pointer !== e.pointerId) return
  const box = canvas.getBoundingClientRect()
  const view = measure(box.width, box.height)
  target = (e.clientY - box.top) / view.scale - view.top
}
canvas.onpointerdown = e => {
  if (s.mode !== 'playing' || pointer !== null || e.button !== 0) return
  pointer = e.pointerId
  canvas.setPointerCapture(pointer)
  steer(e)
}
canvas.onpointermove = steer
canvas.onpointerup = canvas.onlostpointercapture = canvas.onpointercancel = e => {
  if (pointer === e.pointerId) pointer = target = null
}
function suspend() {
  if (s.mode === 'playing') switchMode()
}
window.addEventListener('blur', suspend)
document.addEventListener('visibilitychange', () => { if (document.hidden) suspend() })
window.addEventListener('resize', () => {
  target = pointer = null
  paint = createPainter(canvas)
  render()
})
reduced.addEventListener('change', render)

function step() {
  const up = keys.has('ArrowUp') || keys.has('KeyW')
  const down = keys.has('ArrowDown') || keys.has('KeyS')
  const event = advance(s, {axis: Number(down) - Number(up), target})
  if (event) {
    const good = event.kind === 'star'
    lastHit = {tick: s.tick, y: event.y, color: good ? '#fff898' : '#ff4938'}
    updateHud()
    effect(good)
  }
  if (s.mode !== 'playing') sync()
}
function frame(now) {
  const dt = Math.max(0, Math.min((now - previous) / 1000, .1))
  previous = now
  if (s.mode === 'playing') {
    remainder += dt * HZ
    while (remainder >= 1 && s.mode === 'playing') {
      step()
      remainder--
    }
    render()
  } else if (s.mode === 'ready' && !reduced.matches) render()
  requestAnimationFrame(frame)
}

sync()
if (test) window.gameState = () => {
  const {mode,tick,y,stars,lives} = s
  return {mode,tick,y,stars,lives}
}
if (manual) {
  window.stepGame = ticks => {
    if (!Number.isInteger(ticks) || ticks < 0) throw new Error('Pass a nonnegative tick count')
    for (let n = 0; n < ticks && s.mode === 'playing'; n++) step()
    render()
    return window.gameState()
  }
} else requestAnimationFrame(frame)
