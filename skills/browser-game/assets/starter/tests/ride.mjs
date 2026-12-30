// node tests/ride.mjs : plays the whole game without a picture, in less than a second. Run it after every change of the route or the ride
import * as K from '../site/js/route.js'
import { Ride } from '../site/js/ride.js'
import { pilot } from '../site/js/pilot.js'
const log = [],
  R = new Ride((name, data) => {
    if (name !== 'jump' && name !== 'edge')
      log.push(
        `${R?.time.toFixed(1)} s, ${Math.round(R?.r.s)} m: ${name} ${typeof data === 'number' ? data.toFixed(1) : (data ?? '')}`,
      )
  })
let t = 0,
  top = 0
while (!R.done && t < 300) {
  R.update(1 / 60, pilot)
  t += 1 / 60
  top = Math.max(top, R.r.v)
}
for (const l of log.slice(0, 20)) console.log(l)
console.log(
  `${R.done ? 'FINISH' : 'STUCK'} at ${Math.round(R.r.s)} of ${Math.round(K.FINISH)} m, ${R.time.toFixed(1)} s, ${R.falls} falls, longest jump ${R.best.toFixed(1)} m, top speed ${Math.round(top * 3.6)} km/h, ${Math.round(K.axisY(0) - K.axisY(K.FINISH))} m down`,
)
process.exitCode = R.done && !R.falls ? 0 : 1
