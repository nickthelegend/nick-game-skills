#!/usr/bin/env node
import { readFileSync } from 'node:fs'

const source = new URL('../references/realism.md', import.meta.url)
const text = readFileSync(source, 'utf8').replaceAll('\r\n', '\n')
const rules = text.match(/<!-- rules -->\n```\n([\s\S]+?)\n```/)?.[1]
const effects = new Map()
for (const [, id, title, prompt] of text.matchAll(/^### (\d+)\. (.+)\n```\n([\s\S]+?)\n```/gm)) {
  effects.set(Number(id), { title, prompt })
}
if (!rules || !effects.size) throw new Error('Missing instructions or effects in realism.md')

const selected = new Set()
for (const arg of process.argv.slice(2)) {
  if (!/^\d+$/.test(arg) || !effects.has(Number(arg))) {
    console.error(`Unknown effect "${arg}". Choose a number from 1 to ${effects.size}.`)
    process.exit(2)
  }
  selected.add(Number(arg))
}

if (selected.size) {
  console.log([rules, ...Array.from(selected, id => effects.get(id).prompt)].join('\n\n'))
} else {
  for (const [id, { title }] of effects) console.log(String(id).padStart(2), title)
}
