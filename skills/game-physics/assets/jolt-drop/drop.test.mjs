import { test } from 'node:test'
import assert from 'node:assert/strict'
import { J, createDrop, radius } from './drop.mjs'
import { fixedClock } from './clock.mjs'

function simulate(displayHz, options) {
  const drop = createDrop(options)
  const samples = []
  const clock = fixedClock((dt, tick) => {
    assert.equal(dt, 1 / 60)
    assert.equal(tick, samples.length)
    drop.step(dt)
    samples.push(drop.sample())
  })
  try {
    for (let i = 0; i < 2 * displayHz; i++) {
      const { alpha, dropped } = clock.advance(1 / displayHz)
      assert.ok(alpha >= 0 && alpha < 1)
      assert.equal(dropped, 0)
    }
    assert.equal(samples.length, 120)
    return samples
  } finally {
    drop.dispose()
  }
}

test('gravity changes velocity, and the ball comes to rest on a thin slab', () => {
  const samples = simulate(60)
  assert.ok(Math.abs(samples[29].vy + 9.81 / 2) < 0.001)
  assert.ok(Math.abs(samples.at(-1).y - radius) < 0.01)
  assert.ok(Math.abs(samples.at(-1).vy) < 0.001)
})

test('linear cast catches a sphere travelling more than two metres per tick', () => {
  const samples = simulate(60, { height: 1, vy: -130 })
  for (const { y } of samples) assert.ok(Math.abs(y - radius) < 0.025)
})

test('changing display rate leaves every physics sample intact in this build', () => {
  const reference = simulate(60)
  for (const hz of [30, 47, 90, 144]) assert.deepEqual(simulate(hz), reference)
})

test('stalls bound work, report discarded ticks and keep the fractional remainder', () => {
  const ticks = []
  const clock = fixedClock((dt, tick) => ticks.push(tick), 60, 3)
  clock.advance(1 / 120)
  assert.deepEqual(clock.advance(1), { tick: 3, alpha: 0.5, dropped: 57 })
  clock.resync()
  assert.equal(clock.advance(1 / 120).tick, 3)
  assert.equal(clock.advance(1 / 120).tick, 4)
  assert.deepEqual(ticks, [0, 1, 2, 3])
  assert.throws(() => clock.advance(NaN), RangeError)
})

test('world cleanup is repeatable and returns WASM free memory to baseline', () => {
  const freeBytes = () => J.JoltInterface.prototype.sGetFreeMemory()
  const baseline = freeBytes()
  for (let i = 0; i < 5; i++) {
    const drop = createDrop()
    drop.step(1 / 60)
    drop.dispose()
    drop.dispose()
    assert.throws(() => drop.sample(), /disposed/)
  }
  assert.equal(freeBytes(), baseline)
})
