// Gather all stars and enter E. A fragile tile collapses as you leave it.
export function floor(text) {
  const rows = text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n')
  const width = rows[0].length
  const tiles = rows.join('')
  if (rows.some(r => r.length !== width) || /[^#.SE*~]/.test(tiles) ||
      tiles.split('S').length !== 2 || tiles.split('E').length !== 2) {
    throw new Error('Expected a rectangle of # . S E * ~ with one S and one E')
  }
  const bits = new Map()
  let stars = 0n
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] !== '~' && tiles[i] !== '*') continue
    const bit = 1n << BigInt(bits.size)
    bits.set(i, bit)
    if (tiles[i] === '*') stars |= bit
  }
  const start = { at: tiles.indexOf('S'), remaining: stars, broken: 0n }
  const won = s => tiles[s.at] === 'E'
  const key = s => [s.at, s.remaining, s.broken].join('/')
  const directions = [['U', 0, -1], ['D', 0, 1], ['L', -1, 0], ['R', 1, 0]]

  function* moves({ at, remaining, broken }) {
    if (tiles[at] === 'E') return
    for (const [action, dx, dy] of directions) {
      const x = at % width + dx
      if (x < 0 || x >= width) continue
      const next = at + dx + dy * width
      const tile = tiles[next]
      if (!tile || tile === '#' || (tile === 'E' && remaining)) continue
      if (tile === '~' && (broken & bits.get(next))) continue
      yield [action, {
        at: next,
        remaining: tile === '*' ? remaining & ~bits.get(next) : remaining,
        broken: tiles[at] === '~' ? broken | bits.get(at) : broken,
      }]
    }
  }
  return { start, won, key, moves }
}

// Runtime and solver both call the same rules. Illegal actions leave history intact.
export function play(game) {
  const history = [game.start]
  return {
    get state() { return history.at(-1) },
    move(action) {
      const next = new Map(game.moves(history.at(-1))).get(action)
      if (!next) return false
      history.push(next)
      return true
    },
    undo() {
      if (history.length === 1) return false
      history.pop()
      return true
    },
  }
}
