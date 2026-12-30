import { createDrop } from './drop.mjs'
import { fixedClock } from './clock.mjs'

const drop = createDrop()
const clock = fixedClock(dt => drop.step(dt))
try {
  // Simulate a 144 Hz display and a 60 Hz physics world.
  for (let frame = 1; frame <= 288; frame++) {
    const { tick } = clock.advance(1 / 144)
    if (frame % 36 === 0) console.log({ tick, ...drop.sample() })
  }
} finally {
  drop.dispose()
}
