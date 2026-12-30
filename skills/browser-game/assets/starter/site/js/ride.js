// THE RIDE: all rules and all movement. No three.js in here, so node can play the game without a picture (tests/ride.mjs).
import * as K from './route.js'
const { clamp, smooth, mix } = K,
  ease = (rate, dt) => 1 - Math.exp(-rate * dt),
  wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export const T = {
  step: 1 / 240,
  g: 9.81,
  pedal: 4.6,
  top: 13,
  brake: 8.2,
  drag: 0.003,
  roll: 0.16,
  grip: 10,
  lean: 0.92,
  key: 21,
  flip: 28,
  jump: [1.7, 3.7],
  load: 0.42,
  air: 3.4,
  hard: 17,
}

export class Ride {
  constructor(event = () => {}) {
    this.event = event
    this.keys = { pedal: 0, brake: 0, steer: 0, jump: 0 }
    this.r = {
      x: 0,
      y: 0,
      z: 0,
      h: 0,
      pitch: 0,
      lean: 0,
      v: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      s: 0,
      t: 0,
      air: 0,
      airT: 0,
      crouch: 0,
      wheel: 0,
    }
    this.start()
  }
  start() {
    Object.assign(this.keys, { pedal: 0, brake: 0, steer: 0, jump: 0 })
    this.r.crank = this.r.wheel = this.accumulator = this.time = 0
    this.falls = 0
    this.best = 0
    this.done = false
    this.reset(K.START, 0)
  }
  reset(s, v = 7) {
    const p = K.at(s)
    Object.assign(this.r, {
      x: p.x,
      y: K.axisY(s),
      z: p.z,
      h: p.h,
      pitch: Math.atan(K.slope(s)),
      lean: 0,
      v,
      vx: Math.sin(p.h) * v,
      vy: K.slope(s) * v,
      vz: -Math.cos(p.h) * v,
      s,
      t: 0,
      air: 0,
      airT: 0,
      crouch: 0,
    })
    this.vy = this.r.vy
    this.stick = this.stickV = this.yaw = this.leanV = this.hold = 0
  }
  fall(why) {
    this.falls++
    this.event('fall', why)
    let s = this.r.s
    for (const g of K.GAPS) if (s > g.a - 40 && s < g.b + 4) s = g.a - 60
    this.reset(clamp(s - 6, K.START, K.LEN), 9)
  }
  // Keep fractional time for the next frame. Sample recorded inputs on the same clock.
  update(dt, control) {
    if (!Number.isFinite(dt) || dt <= 0 || this.done) return
    this.accumulator += Math.min(dt, 0.1)
    while (this.accumulator + 1e-12 >= T.step && !this.done) {
      this.accumulator -= T.step
      control?.(this)
      this.step(T.step)
    }
  }
  step(dt) {
    const r = this.r,
      k = this.keys
    if (!this.done && (this.time > 0 || r.v > 0.3 || k.pedal)) this.time += dt
    // a key is 0 or 1, a hand is not: a damped spring in between. Same direction 21 rad/s, change of direction 28, so it is soft and never late
    const want = this.done ? 0 : clamp(k.steer, -1, 1),
      w = !want || Math.sign(want) === Math.sign(this.stick) ? T.key : T.flip
    this.stickV += (w * w * (want - this.stick) - 2 * w * this.stickV) * dt
    this.stick = clamp(this.stick + this.stickV * dt, -1, 1)
    let pop = 0
    if (k.jump) {
      this.hold += dt
      r.crouch += (1 - r.crouch) * ease(11, dt)
    } else {
      if (this.hold > 0) pop = clamp(this.hold / T.load, 0.12, 1)
      this.hold = 0
      r.crouch -= r.crouch * ease(14, dt)
    }

    if (!r.air) {
      const grade = this.grade(),
        th = Math.atan(grade)
      r.pitch += (th - r.pitch) * ease(26, dt)
      let a =
        -T.g * Math.sin(th) -
        T.drag * r.v * r.v -
        Math.min(r.v * 4, T.roll + (Math.abs(r.t) > K.HALF ? 2.4 : 0))
      if (k.pedal && !k.jump) a += T.pedal * clamp(1.12 - r.v / T.top, 0, 1)
      if (k.brake || this.done) a -= Math.min(T.brake, r.v / dt)
      r.v = Math.max(0, r.v + a * dt)
      // the lean makes the turn. With no key pressed the bike slowly straightens along the way
      const limit = Math.min(T.g * Math.tan(T.lean * smooth(0, 5, r.v) + 0.12), T.grip),
        off = wrap(K.heading(r.s) - r.h),
        free = 1 - Math.min(1, Math.abs(this.stick) * 1.6)
      const yaw =
        this.stick * Math.min(limit / Math.max(r.v, 1), 2.3 * smooth(0, 2.5, r.v)) +
        K.curve(r.s) * r.v * 0.2 +
        clamp(off * 1.4, -1.1, 1.1) * free * smooth(0.5, 4, r.v)
      this.yaw += (yaw - this.yaw) * ease(13, dt)
      r.h += this.yaw * dt
      this.leanV +=
        (169 * (clamp(Math.atan((this.yaw * r.v) / T.g), -1, 1) - r.lean) - 26 * this.leanV) * dt
      r.lean += this.leanV * dt
      const flat = r.v * Math.cos(th)
      r.vx = Math.sin(r.h) * flat
      r.vz = -Math.cos(r.h) * flat
      const vy = r.v * Math.sin(th)
      r.x += r.vx * dt
      r.z += r.vz * dt
      this.place()
      const floor = this.floor(),
        free_ = r.y + (vy - T.g * dt) * dt
      if (pop) {
        r.vy = Math.max(vy, this.vy ?? vy) + T.jump[0] + T.jump[1] * pop
        this.lift('jump')
      } else if (free_ > floor + 0.05) {
        r.vy = vy
        this.lift('edge')
      } else {
        r.y = floor
        r.vy = this.vy = vy
      }
    } else {
      r.airT += dt
      r.vy -= T.g * dt
      const p = K.at(r.s),
        help =
          Math.abs(this.stick) < 0.3
            ? clamp(-r.t * 0.8 - (r.vx * Math.cos(p.h) + r.vz * Math.sin(p.h)) * 1.1, -2.6, 2.6)
            : 0,
        side = this.stick * T.air // a quiet hand: without a key the flight bends to the middle of the way
      r.vx += (Math.cos(r.h) * side + Math.cos(p.h) * help) * dt
      r.vz += (Math.sin(r.h) * side + Math.sin(p.h) * help) * dt
      r.x += r.vx * dt
      r.y += r.vy * dt
      r.z += r.vz * dt
      this.place()
      r.h += wrap(Math.atan2(r.vx, -r.vz) - r.h) * ease(3, dt)
      r.lean += (this.stick * 0.34 - r.lean) * ease(4, dt)
      const vh = Math.hypot(r.vx, r.vz),
        floor = this.floor()
      r.pitch +=
        (mix(Math.atan2(r.vy, vh) * 0.7, Math.atan(K.slope(r.s)), smooth(4, 0.4, r.y - floor)) -
          r.pitch) *
        ease(5.5, dt)
      if (r.y <= floor) {
        const th = Math.atan(this.grade()),
          hit = vh * Math.sin(th) - r.vy * Math.cos(th)
        if (floor - r.y > 0.8 || hit > T.hard) return this.fall(hit > T.hard ? 'landing' : 'edge')
        r.y = floor
        r.air = 0
        r.v =
          Math.max(0, vh * Math.cos(th) + r.vy * Math.sin(th)) * (1 - 0.22 * smooth(7.5, T.hard, hit))
        this.yaw = 0
        const far = Math.hypot(r.x - this.from[0], r.z - this.from[1])
        if (r.airT > 0.35) {
          this.best = Math.max(this.best, far)
          this.event('land', far)
        }
      }
    }
    if (k.pedal && !r.air && !k.jump && r.v < T.top) r.crank -= Math.min(r.v, 9) * dt
    r.wheel += (r.v * dt) / 0.37
    if (Math.abs(r.t) > 9 || r.y < K.axisY(r.s) - 5) return this.fall('off')
    if (!this.done && r.s >= K.FINISH && !r.air) {
      this.done = true
      this.event('finish', this.time)
    }
  }
  lift(why) {
    const r = this.r
    r.air = 1
    r.airT = 0
    r.crouch *= 0.6
    this.from = [r.x, r.z]
    this.event(why)
  }
  place() {
    const l = K.locate(this.r.x, this.r.z, this.r.s)
    this.r.s = l.s
    this.r.t = l.t
  }
  floor() {
    const r = this.r,
      g = K.GAPS.find((z) => r.s > z.a && r.s < z.b)
    return g ? K.axisY(r.s) - 9 : Math.abs(r.t) < K.HALF ? K.axisY(r.s) : K.ground(r.x, r.z)
  }
  grade() {
    const r = this.r,
      off = wrap(r.h - K.heading(r.s))
    return K.slope(r.s) * Math.cos(off)
  }
}
