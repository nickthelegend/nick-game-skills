import { readFileSync } from 'node:fs'
import { floor } from './floor.mjs'
import { inspect } from './inspect.mjs'

try {
  const file = process.argv[2] ?? new URL('level.txt', import.meta.url)
  const result = inspect(floor(readFileSync(file, 'utf8')))
  console.log(JSON.stringify(result, null, 2))
  if (!result.solvable) process.exitCode = 1
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
