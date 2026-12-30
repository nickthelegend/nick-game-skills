import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { floor, play } from './floor.mjs'
import { inspect } from './inspect.mjs'

const map = readFileSync(new URL('level.txt', import.meta.url), 'utf8')
const example = floor(map)

test('a permanent bridge removes traps without shortening the optimal route', () => {
  const fragile = inspect(example)
  const permanent = inspect(floor(map.replace('~', '.')))
  assert.equal(fragile.trappedStates, 33)
  assert.equal(permanent.trappedStates, 0)
  assert.equal(fragile.minMoves, permanent.minMoves)
})

test('a shortest solution replays through normal inputs and undoes to the start', () => {
  const report = inspect(example)
  assert.equal(report.minMoves, 12)
  assert.equal(report.shortestPaths, '36')
  const run = play(example)
  for (const action of report.solution) assert.ok(run.move(action))
  assert.ok(example.won(run.state))
  assert.equal(run.state.remaining, 0n)
  assert.ok(run.state.broken)
  for (let i = 0; i < report.minMoves; i++) assert.ok(run.undo())
  assert.deepEqual(run.state, example.start)
  assert.equal(run.undo(), false)
})

test('a premature crossing has legal moves but cannot win until undo', () => {
  const { firstTrap, trappedStates } = inspect(example)
  assert.equal(firstTrap.length, 4)
  assert.ok(trappedStates > 0)
  const run = play(example)
  for (const action of firstTrap) assert.ok(run.move(action))
  assert.ok([...example.moves(run.state)].length)
  assert.equal(inspect({ ...example, start: run.state }).solvable, false)
  assert.ok(run.undo())
  assert.equal(inspect({ ...example, start: run.state }).solvable, true)
})

test('exit waits for pickups and rejected steps preserve history', () => {
  const game = floor('*SE')
  const run = play(game)
  assert.equal(run.move('R'), false)
  assert.equal(run.undo(), false)
  assert.deepEqual(inspect(game).solution, ['L', 'R', 'R'])
})

test('equal-length routes count separately and cycles with exits stay recoverable', () => {
  const report = inspect(floor('S.\r\n.E\r\n'))
  assert.equal(report.shortestPaths, '2')
  assert.equal(report.trappedStates, 0)
  assert.equal(report.firstTrap, null)
})

test('unreachable goal stays unreachable across row boundaries', () => {
  const result = inspect(floor('#S\nE#'))
  assert.equal(result.solvable, false)
  assert.equal(result.minMoves, null)
  assert.deepEqual(result.firstTrap, [])
})

test('incomplete searches and malformed inputs signal errors', () => {
  assert.throws(() => inspect(example, 2), /Result unknown/)
  for (const text of ['SE\n.', 'SS.E', 'S?E', 'S#']) {
    assert.throws(() => floor(text), /rectangle/)
  }
})
