import test from 'node:test'
import assert from 'node:assert/strict'
import { TOP, BOTTOM, FINISH, course, newFlight, toggle, advance } from '../flight.js'

test('a keyboard pilot can fly the entire route without damage', () => {
  const s = newFlight()
  toggle(s)
  const stars = course.filter(item => item.kind === 'star')
  for (let t = 0; t < FINISH; t++) {
    const goal = stars.find(item => item.tick >= t)
    const error = goal ? goal.y - s.y : 0
    advance(s, { axis: Math.abs(error) > 10 ? Math.sign(error) : 0 })
  }
  assert.equal(s.mode, 'won')
  assert.equal(s.stars, stars.length)
  assert.equal(s.lives, 3)
})

test('a missed course and an idle collision run both finish with a loss', () => {
  const misses = newFlight(), idle = newFlight()
  toggle(misses)
  toggle(idle)
  for (let t = 0; t < FINISH; t++) {
    const gate = Math.max(0, Math.ceil((t - 134) / 115))
    // Stay between clear lanes, skipping the stars on purpose.
    const target = [120, 375, 125, 300, 320, 395, 115, 115, 315, 400, 430, 115][gate]
    advance(misses, { target })
    advance(idle)
  }
  assert.equal(idle.lives, 0)
  assert.equal(idle.mode, 'lost')
  assert.equal(idle.stars, 2)
  assert.ok(idle.tick < FINISH)
  assert.ok(misses.lives > 0)
  assert.equal(misses.mode, 'lost')
  assert.equal(misses.tick, FINISH)
  toggle(idle)
  assert.deepEqual(idle, { ...newFlight(), mode: 'playing' })
})

test('pause freezes movement, including a held input, and boundary hits settle', () => {
  const s = newFlight()
  advance(s)
  assert.equal(s.tick, 0)
  toggle(s)
  for (let i = 0; i < 60; i++) advance(s, {axis: -1})
  assert.equal(s.y, TOP)
  toggle(s)
  const before = structuredClone(s)
  for (let i = 0; i < 10; i++) advance(s, {target: BOTTOM})
  assert.deepEqual(s, before)
  toggle(s)
  for (let i = 0; i < 120; i++) advance(s, {target: BOTTOM + 50})
  assert.equal(s.y, BOTTOM)
})
