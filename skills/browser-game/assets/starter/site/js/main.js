// THE GAME: input, camera, menu, automatic quality. Everything else has its own file
import { foley } from './foley.js'
import * as THREE from 'three'
import * as K from './route.js'
import { Ride } from './ride.js'
import { pilot } from './pilot.js'
import { Picture } from './picture.js'
import { light, ground, rider } from './world.js'
import { forest } from './trees.js'

const Q = new URLSearchParams(location.search),
  BOT = Q.has('bot'),
  STILL = Q.has('man') // ?bot=1 the autopilot rides, ?man=1 the page waits for G.step(1/60): for tests
const $ = (q) => document.querySelector(q),
  canvas = $('#c'),
  { clamp } = K,
  ease = (rate, dt) => 1 - Math.exp(-rate * dt)
const touch = matchMedia('(pointer:coarse)').matches
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
const sound = foley()
$('#stats').textContent =
  Math.round(K.FINISH - K.START) +
  ' m  /  ' +
  K.GAPS.length +
  ' jumps  /  ' +
  Math.round(K.axisY(K.START) - K.axisY(K.FINISH)) +
  ' m descent'
if (touch)
  $('#text').textContent =
    'Stay on the trail to the finish. Pedaling is automatic. Steer with the arrows. Hold Jump, then release at the lip.'
$('#mute').onclick = () => {
  const off = sound.toggle()
  $('#mute').textContent = off ? 'Sound off' : 'Sound on'
  $('#mute').setAttribute('aria-pressed', String(off))
}
const renderer = new THREE.WebGLRenderer({
  canvas,
  powerPreference: 'high-performance',
  antialias: false,
})
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(72, 16 / 9, 0.1, 9000),
  picture = new Picture(renderer, scene, camera)
const sun = light(scene)
ground(scene)
const trees = forest(scene),
  man = rider(scene)
let mode = 'menu',
  shake = 0,
  recoveryUntil = 0
const ride = new Ride((name, data) => {
  if (name === 'land') shake = Math.min(1, data / 40)
  if (name === 'fall') {
    snap = true
    recoveryUntil = ride.time + 1.4
  }
  if (name === 'finish') {
    say(
      `Finish. ${data.toFixed(1)} seconds, ${ride.falls === 1 ? '1 fall' : ride.falls + ' falls'}, longest jump ${ride.best.toFixed(1)} m.`,
      'Ride again',
    )
    setMode('end')
  }
})

// ---- keys by their place on the keyboard, so other layouts work too
const down = new Set(),
  fingers = new Map()
const on = (...codes) =>
  Number(codes.some((code) => down.has(code) || [...fingers.values()].includes(code)))
for (const button of document.querySelectorAll('[data-code]')) {
  button.onpointerdown = (e) => {
    e.preventDefault()
    button.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, button.dataset.code)
  }
  button.onlostpointercapture =
    button.onpointercancel =
    button.onpointerup =
      (e) => fingers.delete(e.pointerId)
}
$('#pause').onclick = pause
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'play' && !BOT) pause()
})
addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code) && mode === 'play') e.preventDefault()
  down.add(e.code)
  if (e.code === 'KeyR' && mode === 'play') {
    ride.reset(ride.r.s, 6)
    snap = true
  }
  if (e.code === 'Escape' && mode === 'play') pause()
})
addEventListener('keyup', (e) => down.delete(e.code))
addEventListener('blur', () => {
  down.clear()
  if (mode === 'play' && !BOT) pause()
})
function input() {
  const k = ride.keys
  k.steer = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft')
  k.brake = on('KeyS', 'ArrowDown')
  k.pedal = touch ? Number(!k.brake) : on('KeyW', 'ArrowUp')
  k.jump = on('Space')
}

// ---- the mouse: hand to picture one to one. Nothing eases, nothing trails behind. Half of a movement goes into this picture and half into the next: mouse and screen do not tick together, and this hides it
const look = { yaw: 0, pitch: 0, tx: 0, ty: 0, lx: 0, ly: 0, idle: 9, home: false }
addEventListener('mousemove', (e) => {
  if (document.pointerLockElement !== canvas) return
  look.tx = clamp(look.tx + e.movementX * 0.0021, -3, 3)
  look.ty = clamp(look.ty - e.movementY * 0.0021, -0.6, 0.6)
  look.idle = 0
  look.home = false
})
function mouse(dt) {
  look.yaw = (look.tx + look.lx) / 2
  look.pitch = (look.ty + look.ly) / 2
  look.lx = look.tx
  look.ly = look.ty
  look.idle += dt
  // the view stays where the hand has put it. Only after a long look to the side, with the hand off the mouse, it swings back behind the rider. Any touch stops that
  if (look.idle > 2.4 && ride.r.v > 3 && (Math.abs(look.tx) > 0.45 || Math.abs(look.ty) > 0.34))
    look.home = true
  if (look.home) {
    const k = ease(1.6, dt)
    look.tx -= look.tx * k
    look.ty -= look.ty * k
    if (Math.abs(look.tx) + Math.abs(look.ty) < 0.006) look.home = false
  }
}
let raw = true
function lock() {
  if (navigator.webdriver || BOT || STILL || touch || !canvas.requestPointerLock) return // never in a test: a locked pointer in a hidden browser can take the real mouse of the computer
  const p = raw ? canvas.requestPointerLock({ unadjustedMovement: true }) : canvas.requestPointerLock()
  p?.catch?.((e) => {
    if (raw && e.name === 'NotSupportedError') {
      raw = false
      lock()
    } else
      setTimeout(() => {
        if (mode === 'play' && !document.pointerLockElement)
          canvas.requestPointerLock()?.catch?.(() => {})
      }, 1450)
  }) // Chrome refuses for about a second after Esc
}
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement && mode === 'play') pause()
})

// ---- modes
const say = (text, button) => {
  $('#text').textContent = text
  $('#go').textContent = button
}
function setMode(m) {
  mode = m
  document.body.classList.toggle('play', m === 'play')
  if (m !== 'play') {
    sound.quiet()
    fingers.clear()
    down.clear()
    document.exitPointerLock?.()
    $('#go').focus()
  }
}
function play() {
  if (mode === 'end' || mode === 'menu') {
    ride.start()
    recoveryUntil = shake = look.lx = look.ly = look.tx = look.ty = 0
    snap = true
  }
  setMode('play')
  lock()
  if (!STILL && !BOT) {
    try {
      sound.start()
    } catch {
      $('#mute').textContent = 'Sound unavailable'
    }
  }
}
function pause() {
  say('Paused. Your time and position are saved for this run.', 'Resume')
  setMode('pause')
}
$('#go').addEventListener('click', play)

// ---- the camera: behind and above, looks a little into the bend, wider with speed, never under the ground
const eye = new THREE.Vector3(),
  aim = new THREE.Vector3(),
  ahead = new THREE.Vector3()
let snap = true,
  dir = 0,
  high = 0
function follow(dt) {
  const r = ride.r,
    wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)),
    speed = K.smooth(4, 28, r.v)
  if (snap) {
    dir = r.h
    high = r.y
  }
  dir += wrap(r.h + 0.25 * wrap(K.heading(Math.min(r.s + 9, K.LEN)) - r.h) - dir) * ease(6, dt)
  high += (r.y - high) * ease(r.air ? 7 : 16, dt)
  if (Math.abs(high - r.y) > 1.2) high = r.y + 1.2 * Math.sign(high - r.y)
  const menu = mode === 'menu',
    portrait = camera.aspect < 1
  const a = dir + look.yaw,
    back = (menu ? 4.8 : 3.7) + 0.9 * speed,
    tilt = -0.2 + look.pitch + (r.air ? -0.04 : Math.atan(K.slope(r.s)) * 0.45)
  eye.set(
    r.x - Math.sin(a) * Math.cos(tilt) * back,
    high + 1.45 - Math.sin(tilt) * back,
    r.z + Math.cos(a) * Math.cos(tilt) * back,
  )
  eye.y = Math.max(eye.y, K.ground(eye.x, eye.z) + 0.5)
  shake *= Math.exp(-6 * dt)
  if (!reduced) eye.y += Math.sin(ride.time * 60) * 0.05 * shake
  camera.position.copy(eye)
  aim.set(r.x + Math.sin(a) * 3, high + 1.25 + Math.sin(tilt) * 2, r.z - Math.cos(a) * 3)
  camera.lookAt(aim)
  if (menu && !portrait) camera.rotateY(0.27)
  if (menu && portrait) camera.rotateX(-0.25)
  const fov = 66 + (reduced ? 0 : 14 * speed)
  camera.fov += (fov - camera.fov) * (snap ? 1 : ease(3, dt))
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  snap = false
}
// ---- one picture
function step(dt, draw = true) {
  if (mode === 'play') {
    if (!BOT) input()
    ride.update(dt, BOT ? pilot : undefined)
    sound.update(ride.r)
    const gap = K.GAPS.find((g) => g.a > ride.r.s && g.a - ride.r.s < Math.max(24, ride.r.v * 1.5))
    const jump = gap ? (gap.a - ride.r.s < Math.max(4, ride.r.v * 0.25) ? 'Release!' : 'Hold jump') : ''
    $('#cue').textContent = ride.time < recoveryUntil ? 'Back on trail' : jump
  } else if (mode === 'menu')
    look.tx = 0.42 + (STILL || reduced ? 0 : Math.sin(performance.now() / 6000) * 0.18)
  const r = ride.r
  mouse(dt)
  man.pose(r)
  follow(dt)
  ahead.set(Math.sin(dir + look.yaw), 0, -Math.cos(dir + look.yaw))
  sun.follow(camera.position, ahead)
  trees.update(camera, dt)
  $('#hud b').textContent = Math.round(r.v * 3.6)
  $('#hud i').textContent = ride.time.toFixed(1)
  $('#hud u').style.transform = `scaleX(${clamp((r.s - K.START) / (K.FINISH - K.START), 0, 1)})`
  if (draw) picture.draw()
}
// ---- automatic quality. Two different brakes: the graphics card (fewer pixels help) and the processor (only fewer things help).
// The trap: fewer pixels on a computer with a slow processor make the picture blurred and not one bit faster. So look at the time of our own code first
const STEPS = [1, 0.85, 0.72, 0.6, 0.5],
  cost = (share) => 0.35 + 0.65 * share * share // cost: what a picture needs compared with full size. Measure it on your own game
let level = 0,
  code = 0,
  beat = 1 / 60
// how fast is this screen? The time between two pictures while nothing else is going on
const listen = () =>
  new Promise((ok) => {
    const t = []
    let a = 0
    const f = (n) => {
      if (a) t.push((n - a) / 1000)
      a = n
      t.length < 14 ? requestAnimationFrame(f) : ok(clamp(t.sort((x, y) => x - y)[5], 1 / 240, 1 / 50))
    }
    requestAnimationFrame(f)
  })
// behind the menu: draw the real view a few times and start at the step that fits. A slow computer then does not begin with ten bad seconds
async function bench() {
  beat = await listen()
  const gl = renderer.getContext(),
    dot = new Uint8Array(4),
    finish = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot) // asking for one pixel makes the page wait until the card is done
  let all = 1e9,
    own = 1e9
  picture.draw()
  finish()
  for (let k = 0; k < 3; k++) {
    const t = performance.now()
    for (let i = 0; i < 4; i++) picture.draw()
    own = Math.min(own, (performance.now() - t) / 4)
    finish()
    all = Math.min(all, (performance.now() - t) / 4)
    await new Promise((ok) => setTimeout(ok, 8))
  }
  const room = beat > 0.012 ? beat * 860 : 14 // ms a picture may take. A fast screen gets at least 70 a second
  if (all <= room) return
  if (own > all * 0.6) {
    trees.near = 40
    sunSmall()
  } else {
    level = STEPS.findIndex((s) => all * cost(s) <= room)
    if (level < 0) level = STEPS.length - 1
    picture.size(STEPS[level])
  }
}
const count = { t: 0, n: 0, late: 0, wait: 2 }
function tune(dt) {
  if (dt > 0.25) return
  if (count.wait > 0) {
    count.wait -= dt
    return
  }
  count.t += dt
  count.n++
  if (dt > beat * 1.25 && dt > 0.0152) count.late++
  if (count.t < 1) return
  const mean = count.t / count.n,
    late = count.late / count.n
  count.t = count.n = count.late = 0
  if (late < 0.25) return
  count.wait = 0.5
  if (code > mean * 0.6) {
    if (trees.near > 30) {
      trees.near -= 20
      sunSmall()
    }
  } else if (level < STEPS.length - 1) picture.size(STEPS[++level])
}
function sunSmall() {
  scene.traverse((o) => {
    if (o.isDirectionalLight && o.shadow.mapSize.x > 1024) {
      o.shadow.mapSize.set(1024, 1024)
      o.shadow.map?.dispose()
      o.shadow.map = null
    }
  })
}
addEventListener('resize', () => {
  picture.size()
  step(0)
})

picture.size(clamp(Number(Q.get('share')) || 1, 0.4, 1))
follow(0)
trees.update(camera, 0)
await renderer.compileAsync(scene, camera) // shaders are built in the background, so the first metres do not stutter
step(1 / 60)
if (!STILL && !Q.has('share')) await bench()
say($('#text').textContent, 'Start ride')
$('#go').disabled = false
let last = 0
function frame(now) {
  requestAnimationFrame(frame)
  const dt = (now - last) / 1000
  last = now
  if (STILL || dt <= 0 || mode === 'pause' || mode === 'end' || (reduced && mode === 'menu')) return
  const t = performance.now()
  step(Math.min(dt, 0.1))
  code += (performance.now() - t - code) * 0.08
  if (mode === 'play' && !Q.has('share')) tune(dt)
}
requestAnimationFrame(frame)
if (STILL || BOT)
  window.G = {
    step,
    play,
    ride,
    r: ride.r,
    K,
    camera,
    picture,
    trees,
    renderer,
    get mode() {
      return mode
    },
    get level() {
      return level
    },
    get code() {
      return code
    },
  }
window.READY = true
