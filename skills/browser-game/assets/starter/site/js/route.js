// THE ROUTE: the one place that knows where the way is. Pure numbers, no three.js, so the page, the tests and a worker can all use it.
// World in metres: +y up, -z north, +x east. s = distance along the way, t = metres to the right of its middle.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
export const smooth = (a, b, x) => {
  x = clamp((x - a) / (b - a), 0, 1)
  return x * x * (3 - 2 * x)
}
export const mix = (a, b, k) => a + (b - a) * k

// [length m, turn in degrees (+ right), slope, kind, name]   kind: d = trail, g = gap (nothing underfoot)
const PLAN = [
  [40, 0, -0.06, 'd', 'start'],
  [60, 35, -0.16, 'd'],
  [70, -60, -0.14, 'd'],
  [40, 0, -0.22, 'd'],
  [16, 0, 0.1, 'd', 'kick1'],
  [8, 0, -0.2, 'g', 'gap1'],
  [50, 0, -0.3, 'd', 'land1'],
  [80, 70, -0.12, 'd'],
  [60, -30, -0.16, 'd'],
  [70, -65, -0.14, 'd'],
  [50, 10, -0.26, 'd'],
  [18, 0, 0.12, 'd', 'kick2'],
  [11, 0, -0.22, 'g', 'gap2'],
  [60, 0, -0.32, 'd', 'land2'],
  [90, 60, -0.1, 'd'],
  [90, -50, -0.12, 'd'],
  [60, 0, -0.06, 'd', 'finish'],
  [30, 0, 0, 'd', 'yard'],
]
export const HALF = 2.2,
  STEP = 0.25 // half width of the way, step of the table
export const ZONES = []
let len = 0
for (const [l, turn, slope, kind, name = ''] of PLAN) {
  ZONES.push({ a: len, b: len + l, turn, slope, kind, name })
  len += l
}
export const LEN = len,
  zone = (n) => ZONES.find((z) => z.name === n)
export const zoneAt = (s) => ZONES.find((z) => s < z.b) || ZONES[ZONES.length - 1]
export const START = 8,
  FINISH = zone('finish').b,
  GAPS = ZONES.filter((z) => z.kind === 'g')

// tables: heading, place and height every 25 cm. Turns and slopes are blurred, so there is no kink between two pieces; the lip of a jump stays sharp
const N = Math.round(LEN / STEP) + 1
const table = (f) =>
  Float64Array.from({ length: N }, (_, i) => f(zoneAt(Math.min(i * STEP, LEN - 1e-6))))
const blur = (a, metres) => {
  const r = Math.ceil((metres * 2.6) / STEP),
    w = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-0.5 * (((i - r) * STEP) / metres) ** 2)),
    sum = w.reduce((p, q) => p + q)
  return a.map((_, i) => {
    let v = 0
    for (let j = -r; j <= r; j++) v += a[clamp(i + j, 0, N - 1)] * w[j + r]
    return v / sum
  })
}
const BEND = blur(
    table((z) => (z.turn * Math.PI) / 180 / (z.b - z.a)),
    5,
  ),
  RAW = table((z) => z.slope),
  SLOPE = blur(RAW, 4)
for (let i = 0; i < N; i++)
  for (const g of GAPS)
    if (i * STEP > g.a - 5 && i * STEP < g.b)
      SLOPE[i] = i * STEP < g.a ? 0.1 + 0.1 * smooth(g.a - 5, g.a, i * STEP) : RAW[i]
const H = new Float64Array(N),
  X = new Float64Array(N),
  Y = new Float64Array(N),
  Z = new Float64Array(N)
Y[0] = 200
for (let i = 1; i < N; i++) {
  H[i] = H[i - 1] + ((BEND[i - 1] + BEND[i]) / 2) * STEP
  const h = (H[i - 1] + H[i]) / 2
  X[i] = X[i - 1] + Math.sin(h) * STEP
  Z[i] = Z[i - 1] - Math.cos(h) * STEP
  Y[i] = Y[i - 1] + ((SLOPE[i - 1] + SLOPE[i]) / 2) * STEP
}
const read = (A, s) => {
  const f = clamp(s / STEP, 0, N - 1.001),
    i = f | 0
  return A[i] + (A[i + 1] - A[i]) * (f - i)
}
export const axisY = (s) => read(Y, s),
  slope = (s) => read(SLOPE, s),
  curve = (s) => read(BEND, s),
  heading = (s) => read(H, s)
export function at(s, t = 0) {
  const h = heading(s)
  return { x: read(X, s) + Math.cos(h) * t, y: axisY(s), z: read(Z, s) + Math.sin(h) * t, h }
}

// place in the world -> { s, t, d }. near = where you were a moment ago: keeps you on the right part when the way passes close to itself
export function locate(x, z, near = -1) {
  let best = 1e9,
    k = 0
  const a = near < 0 ? 0 : clamp(Math.round(near / STEP) - 60, 0, N - 1),
    b = near < 0 ? N : Math.min(N, a + 121),
    step = near < 0 ? 8 : 2
  for (let i = a; i < b; i += step) {
    const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2
    if (d < best) {
      best = d
      k = i
    }
  }
  let s = k * STEP,
    t = 0
  for (let i = 0; i < 3; i++) {
    const h = heading(s),
      dx = x - read(X, s),
      dz = z - read(Z, s)
    t = dx * Math.cos(h) + dz * Math.sin(h)
    s = clamp(s + dx * Math.sin(h) - dz * Math.cos(h), 0, LEN)
  }
  return { s, t, d: Math.hypot(x - read(X, s), z - read(Z, s)) }
}

// ---- the ground: close to the way it has exactly the height of the way, farther out it rolls and rises. The mesh and the wheels ask the same function
const hash = (x, z) => {
  const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453
  return v - Math.floor(v)
}
export const noise = (x, z) => {
  const i = Math.floor(x),
    j = Math.floor(z),
    f = x - i,
    g = z - j,
    u = f * f * (3 - 2 * f),
    v = g * g * (3 - 2 * g)
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v)
}
const KNOTS = []
for (let s = 0; s <= LEN; s += 10) KNOTS.push([read(X, s), read(Z, s), axisY(s)])
export function ground(x, z) {
  let w = 0,
    y = 0
  for (const [kx, kz, ky] of KNOTS) {
    const q = 1 / (((kx - x) ** 2 + (kz - z) ** 2) ** 2 + 1)
    w += q
    y += q * ky
  } // smooth average of all parts of the way, so no cliffs where two of them meet
  y /= w
  const l = locate(x, z),
    out = Math.max(0, l.d - HALF)
  const wild =
    y +
    smooth(0, 90, out) * (62 * (noise(x / 95, z / 95) - 0.42) + 16 * (noise(x / 31, z / 31) - 0.5)) +
    smooth(0, 12, out) * (3 * (noise(x / 9, z / 9) - 0.5) - 1.2)
  let g = mix(axisY(l.s), wild, smooth(1.2, 16, out))
  for (const p of GAPS)
    g -=
      9 *
      smooth(p.a - 0.4, p.a + 0.8, l.s) *
      (1 - smooth(p.b - 0.8, p.b + 0.4, l.s)) *
      (1 - smooth(8, 26, out))
  return g
}
