// the autopilot for tests: looks ahead, steers to the middle, brakes for bends, loads a jump before every gap
import * as K from './route.js'
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export function pilot(R) {
  const r = R.r,
    k = R.keys
  if (R.done) {
    k.steer = k.jump = k.pedal = 0
    return
  }
  const turn =
    wrap(K.heading(Math.min(K.LEN - 1, r.s + 1.5 + r.v * 0.12)) - r.h) +
    Math.atan(-r.t / Math.max(4, r.v * 0.45))
  k.steer = r.air && r.airT < 0.3 ? 0 : K.clamp(turn * 4.5, -1, 1)
  let most = 40
  for (let q = 0; q < r.v * 2.4 + 4; q += 2)
    most = Math.min(
      most,
      Math.sqrt(8 / Math.max(Math.abs(K.curve(Math.min(r.s + q, K.LEN - 1))), 1e-4) + 12 * q),
    )
  k.brake = r.v > most ? 1 : 0
  k.pedal = !k.brake && r.v < 13 ? 1 : 0
  k.jump = K.GAPS.some((g) => r.s > g.a - 12 && r.s < g.a - 0.3) ? 1 : 0
}
