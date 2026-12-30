import { course, SPEED } from './flight.js'

const TAU = 2 * Math.PI
const ink = '#261e38', cream = '#fff3c9', red = '#ed4933'
function path(c, d, fill, stroke, width = 1) {
  const p = new Path2D(d)
  if (fill) { c.fillStyle = fill; c.fill(p) }
  if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(p) }
}
function circle(c, x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}
function gradient(g, stops) {
  stops.forEach(([k, color]) => g.addColorStop(k, color))
  return g
}
function random(seed) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
}

// Fit every playable altitude and at least one approaching gate, even in portrait.
export function measure(w, h) {
  const scale = Math.min(w / 480, h / 540)
  const width = w / scale
  const height = h / scale
  return { width, height, scale, top: (height - 540) / 2, shipX: Math.min(width * 0.21, 245) }
}

// A cached sky and three separate repeating ridges. Rebuild only on resize.
function surface(w, h, resolution, paint) {
  const layer = document.createElement('canvas')
  layer.width = Math.ceil(w * resolution)
  layer.height = Math.ceil(h * resolution)
  const c = layer.getContext('2d')
  c.scale(layer.width / w, layer.height / h)
  paint(c)
  return layer
}

function sky(c, w, h, offset) {
  const rng = random(387)
  const horizon = offset + 425
  c.fillStyle = gradient(c.createLinearGradient(0, offset - 30, 0, horizon),
    [[0, '#1f2459'], [.31, '#765390'], [.60, '#ee7a79'], [.81, '#ffae67'], [1, '#ffdb96']])
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < w / 5; i++) {
    const x = rng() * w, y = rng() * (offset + 215)
    circle(c, x, y, 0.28 + rng() * 0.9, '#fffcedad')
    if (i % 19 === 0) {
      c.fillStyle = '#fff7db77'
      c.fillRect(x - 4, y - 0.4, 8, 0.8)
      c.fillRect(x - .4, y - 4, .8, 8)
    }
  }
  const x = w * .74, y = offset + 252
  const halo = gradient(c.createRadialGradient(x,y,60,x,y,272),
    [[0,'#fff59eab'], [.5,'#ffbf584d'], [1,'#ffbf5800']])
  circle(c,x,y,272,halo)
  circle(c,x,y,86,cream)
  for (let i = 0; i < 30; i++) {
    const r = 5 + rng() * 10
    const cx = rng() * w, cy = offset + 140 + rng() * 210
    c.fillStyle = i % 3 ? '#ffc07b9c' : '#ffefae87'
    c.beginPath()
    c.ellipse(cx, cy, r * 7, r * .12, 0, 0, TAU)
    c.fill()
  }
  for (let i = 0; i < 6; i++) {
    c.save()
    c.translate(x - 86 + rng() * 121, y - 152 + rng() * 43)
    const scale = .6 + rng()
    c.scale(scale,scale)
    path(c, 'M-8 -3Q-3 -4 0 0Q3 -4 8 -3Q3 -3 0 2Q-3 -3 -8 -3', '#43294e')
    c.restore()
  }
}

function ridge(c, width, depth, k) {
  const rng = random(1858 + k)
  const base = ['#955075','#583963','#272442'][k]
  const light = ['#d47478','#915071','#553457'][k]
  const canopy = [0, 55, 72][k]
  const y = x => 112 - 68 * Math.cos(x * TAU * 3 / width + k * 3.1)
    + 13 * Math.sin(x * TAU * 7 / width) - 16 * Math.cos(x * TAU * 9 / width + k)
  c.fillStyle = gradient(c.createLinearGradient(0, 70, 0, 255), [[0, base], [1, light]])
  c.beginPath()
  c.moveTo(0,depth)
  for (let x = 0; x <= width; x += 3) c.lineTo(x,y(x) - 4 * rng())
  c.lineTo(width,depth)
  c.fill()
  c.fillStyle = base
  if (k) {
    for (let x = 0; x < width; x += 3 + rng() * 6) {
      const top = y(x)
      const h = Math.min(top, canopy * (.24 + .66 * rng()))
      c.beginPath()
      for (let i = 0; i < 4; i++) {
        const spread = h * (.075 + .03 * i)
        const start = top - h * (1 - .21 * i)
        c.moveTo(x - spread,start + h * .42)
        c.lineTo(x,start)
        c.lineTo(x + spread,start + h * .42)
      }
      c.fill()
    }
  }
  // Silhouettes of the watchtowers.
  for (let x = 110 + 40 * k; x < width - 56; x += 340) {
    const top = Math.max(44, y(x) - 54)
    c.fillStyle = base
    c.fillRect(x - 14,top,28,62)
    c.fillRect(x - 2,top - 38,4,42)
    c.save()
    c.translate(x, top)
    path(c,'M-23 2 L0 -17 L23 2Z',base)
    path(c,'M0 -38 L22 -34 L0 -30Z',light)
    for (let i = -1; i <= 1; i++) {
      c.fillStyle = '#ffd298'
      c.fillRect(i * 8 - 1.6,7,3.2,6)
    }
    c.restore()
  }
}

function ship(c, x, y, scale, tilt, time) {
  c.save()
  c.translate(x,y)
  c.rotate(tilt)
  c.scale(scale,scale)
  c.lineJoin = 'round'
  const flag = Math.sin(time * 6) * 2
  path(c,`M-31 -6Q-47 ${flag - 8} -60 ${flag - 4}L-55 ${flag - 1}L-58 ${flag + 2}Q-44 -5 -31 -1Z`,red,ink,1)
  path(c,'M-19 0L-36 -17L-44 -16L-39 -5L-28 0L-43 10L-41 15L-31 14L-18 5Z','#dc391f',ink,1.3)
  path(c,'M-35 -8L-38 -14 M-33 7L-37 12',null,cream,2)
  path(c,'M-18 8L-12 23 M-6 11L-6 22 M8 9L6 21 M19 6L12 23 M-21 24H-12',null,ink,1.2)
  const hull = 'M-37 -1C-24 -22 33 -25 35 -3C36 18 -21 24 -37 -1Z'
  path(c,hull,'#ffe7aa')
  c.save()
  c.clip(new Path2D(hull))
  path(c,'M-39 -1Q-19 -17 37 -7L36 -23L-38 -23Z M-39 -1Q-7 12 37 0L37 7Q-7 23 -39 -1Z M-39 -1Q-19 -8 37 -5L37 -1Q-7 6 -39 -1Z',red)
  path(c,'M-27 -13Q-34 -3 -24 11 M-11 -20Q-23 -2 -7 18 M10 -19Q-4 -1 13 18 M29 -14Q21 -4 30 12',null,'#85353e99',.6)
  path(c,hull,gradient(c.createLinearGradient(0,-16,0,15),[[0,'#fffda180'],[.42,'#ffad4400'],[1,'#5e214ebf']]))
  path(c,'M-13 -11Q4 -17 21 -12Q9 -14 -13 -11','#fffaeac9')
  c.restore()
  path(c,hull,null,ink,1.5)
  path(c,'M-14 20 L15 20 L13 26 L5 29 L-9 29 L-14 25Z','#ac392e',ink,1.5)
  path(c,'M-12 21 L14 21',null,'#ffb349',1.3)
  for (let a = -6; a < 11; a += 7) circle(c,a,24.8,1.4,cream)
  c.translate(-21,24)
  c.scale(1, .3 + .7 * Math.abs(Math.cos(time * 27)))
  path(c,'M0 -7Q-4 -6 0 0Q4 6 0 7Q-3 6 0 0Q3 -6 0 -7',cream,ink,.9)
  c.restore()
}

function gate(c, x, item, time) {
  c.save()
  c.translate(x, item.y)
  c.lineJoin = 'round'
  if (item.kind === 'star') {
    const glow = gradient(c.createRadialGradient(0,0,8,0,0,42),[[0,'#ffffa8c4'],[1,'#ffce6500']])
    circle(c,0,0,42,glow)
    c.rotate(.14 * Math.sin(time * 3))
    path(c,'M0 -20L6 -6L18 0L6 6L0 20L-6 6L-18 0L-6 -6Z','#ffc02a','#662042',2)
    path(c,'M0 -14L3 -3L13 0L3 3L0 14L-3 3L-13 0L-3 -3Z',cream)
    path(c,'M14 -16V-8M10 -12H18',null,cream,1.5)
  } else {
    c.save()
    c.rotate(time * .45)
    for (let n=0; n<8; n++) {
      path(c,'M-6 11L0 24L6 11Z',ink,'#f88270',1)
      c.rotate(TAU / 8)
    }
    c.restore()
    circle(c,0,0,17,ink)
    circle(c,0,0,13,'#64254b')
    path(c,'M-6 -6L6 6M-6 6L6 -6',null,'#ff9a83',4)
  }
  c.restore()
}

export function createPainter(canvas) {
  const c = canvas.getContext('2d', {alpha:false})
  const {width:w, height:h} = canvas.getBoundingClientRect()
  const { width, height, scale, top, shipX } = measure(w,h)
  const res = Math.min(devicePixelRatio, 2, 2400 / w, 1800 / h)
  canvas.width = Math.round(w * res)
  canvas.height = Math.round(h * res)
  c.scale(scale * res, scale * res)
  const density = Math.min(2, scale * res)
  const backdrop = surface(width,height,density,ctx => sky(ctx,width,height,top))
  const tile = 1152, depth = Math.ceil(top + 400)
  const ridges = [0,1,2].map(k => surface(tile,depth,density,ctx => ridge(ctx,tile,depth,k)))
  return (s, seconds, reduced, lastHit) => {
    const intro = s.mode === 'ready'
    const time = reduced ? 0 : intro ? seconds : s.tick / 60
    c.drawImage(backdrop,0,0,width,height)
    c.save()
    c.translate(0,top)
    ridges.forEach((image,k) => {
      const offset = (time * [4, 12, 30][k]) % tile
      for (let x = -offset; x < width; x += tile) {
        c.drawImage(image,x,247 + k * 82,tile + .5,depth)
      }
    })
    if (intro) {
      const narrow = w < 670 && h >= w
      ship(c,narrow ? width * .53 : width * .78, (narrow ? 118 : 222) + 4 * Math.sin(time * 1.5),
        narrow ? 2.6 : Math.min(width / 310, 4.2), -.09, time)
    } else {
      for (const [i, item] of course.entries()) {
        const x = shipX + (item.tick - s.tick) * SPEED
        if (x > width + 45) break
        if (x > -45 && !s.taken.has(i)) gate(c,x,item,time)
      }
      if (lastHit && !reduced) {
        const p = (s.tick - lastHit.tick) / 26
        if (p < 1) {
          c.globalAlpha = 1 - p
          for (let n = 0; n < 11; n++) {
            const r = 21 + p * 42, a = n * TAU / 11
            circle(c,shipX + Math.cos(a) * r,lastHit.y + Math.sin(a) * r,3,lastHit.color)
          }
          c.globalAlpha = 1
        }
      }
      ship(c,shipX,s.y,.92,reduced ? 0 : s.vy * .043,time)
    }
    c.restore()
  }
}
