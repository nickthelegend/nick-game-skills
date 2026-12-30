// Explore all reachable states for a small, deterministic, unit-cost game.
// moves(state) yields [action, nextState] pairs. Exclude undo and restart.
export function inspect({ start, key, moves, won }, limit = 50000) {
  if (!Number.isSafeInteger(limit) || limit < 1) throw new RangeError('Invalid state budget')
  const queue = []
  const byKey = new Map()
  const recoverable = []
  function discover(state, prev = null, action = null) {
    const id = key(state)
    const distance = prev ? prev.distance + 1 : 0
    let node = byKey.get(id)
    if (!node) {
      if (queue.length >= limit) throw new RangeError('State budget exceeded. Result unknown.')
      node = { state, distance, prev, action, parents: [], count: 0n, canWin: false }
      queue.push(node)
      byKey.set(id, node)
    }
    if (node.distance === distance) node.count += prev ? prev.count : 1n
    if (prev) node.parents.push(prev)
  }
  discover(start)

  let best = null
  let paths = 0n
  for (const node of queue) {
    if (won(node.state)) {
      best ??= node
      if (node.distance === best.distance) paths += node.count
      node.canWin = true
      recoverable.push(node)
      continue
    }
    for (const [action, next] of moves(node.state)) discover(next, node, action)
  }

  // A state can have legal moves yet be stuck forever in a losing loop.
  for (const node of recoverable) {
    for (const parent of node.parents) {
      if (parent.canWin) continue
      parent.canWin = true
      recoverable.push(parent)
    }
  }

  function route(node) {
    if (!node) return null
    const actions = []
    while (node.prev) {
      actions.push(node.action)
      node = node.prev
    }
    return actions.reverse()
  }
  return {
    solvable: Boolean(best),
    minMoves: best?.distance ?? null,
    solution: route(best),
    shortestPaths: paths.toString(),
    reachableStates: queue.length,
    trappedStates: queue.length - recoverable.length,
    firstTrap: route(queue.find(node => !node.canWin)),
  }
}
