import test from 'node:test'
import assert from 'node:assert/strict'
import { Ride } from '../site/js/ride.js'
import { at, locate, START, FINISH } from '../site/js/route.js'
import { pilot } from '../site/js/pilot.js'

test('one input trace finishes identically across render rates', () => {
  const outcomes = [30, 47, 60, 90, 144].map((hz) => {
    const ride = new Ride()
    let count = 0
    while (!ride.done && count++ < hz * 90) ride.update(1 / hz, pilot)
    assert.equal(ride.done, true)
    assert.equal(ride.falls, 0)
    assert.ok(ride.best > 10)
    return [ride.time, ride.best, ride.r]
  })
  for (const outcome of outcomes) assert.deepEqual(outcome, outcomes[0])
})

test('no movement on zero time, bounded recovery, clean restart', () => {
  const ride = new Ride()
  ride.keys.pedal = 1
  ride.update(0)
  assert.equal(ride.time, 0)
  ride.update(2)
  assert.ok(ride.time <= 0.101)
  ride.fall('off')
  assert.equal(ride.falls, 1)
  ride.start()
  assert.deepEqual(ride.r, new Ride().r)
  assert.equal(ride.falls, 0)
  assert.equal(ride.keys.pedal, 0)
})

test('route and inverse agree on both sides of the lane', () => {
  for (let s = START; s < FINISH; s += 3.5)
    for (const t of [-2, 0, 2]) {
      const p = at(s, t),
        back = locate(p.x, p.z, s)
      assert.ok(Math.abs(back.s - s) < 0.01 && Math.abs(back.t - t) < 0.01)
    }
})
