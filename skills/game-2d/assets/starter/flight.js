// Horizontal distance is measured in ticks until passing the ship. Height is in world units.
export const HZ = 60, SPEED = 2.4, GOAL = 8, TOP = 105, BOTTOM = 435
const heights = [270, 170, 350, 400, 245, 140, 310, 395, 255, 155, 345, 215]
const traps = [[], [270], [270], [172], [130, 385], [270], [190, 425],
               [270], [134, 380], [270], [120, 240], [335]]
export const course = heights.flatMap((y, i) => {
  const tick = 110 + i * 115
  return [{ tick, y, kind: 'star' }, ...traps[i].map(y => ({ tick, y, kind: 'mine' }))]
})
export const FINISH = course.at(-1).tick + 50

export function newFlight() {
  return { tick: 0, y: 270, vy: 0, lives: 3, stars: 0, mode: 'ready', taken: new Set() }
}

export function toggle(s) {
  if (s.mode === 'playing') s.mode = 'paused'
  else if (s.mode === 'paused') s.mode = 'playing'
  else Object.assign(s, newFlight(), { mode: 'playing' })
}

// One call per fixed update. No DOM, randomness or clock reads.
export function advance(s, { axis = 0, target = null } = {}) {
  if (s.mode !== 'playing') return
  s.tick++
  const aim = target === null ? axis : (target - s.y) / 25
  s.vy += (Math.max(-1, Math.min(1, aim)) * 4 - s.vy) * 0.28
  s.y += s.vy
  if (s.y < TOP || s.y > BOTTOM) {
    s.y = Math.max(TOP, Math.min(BOTTOM, s.y))
    s.vy = 0
  }

  // Generous star pickups, forgiving mine contacts. Ignore fins and rigging.
  let event
  for (const [i, item] of course.entries()) {
    const x = (item.tick - s.tick) * SPEED
    if (x > 48) break
    if (x < -48 || s.taken.has(i)) continue
    const star = item.kind === 'star'
    const hit = (x / (star ? 48 : 45)) ** 2 + ((s.y - item.y) / (star ? 41 : 31)) ** 2 <= 1
    if (!hit) continue
    if (star) s.stars++
    else s.lives--
    s.taken.add(i)
    event = item
  }
  if (s.lives === 0) s.mode = 'lost'
  else if (s.tick >= FINISH) s.mode = s.stars >= GOAL ? 'won' : 'lost'
  return event
}
