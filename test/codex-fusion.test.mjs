import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')
const original = read('codex/effort-slider.css')
const fusion = read('codex/effort-slider-fusion.css')
const palette = [
  ['#5eead4', '#38bdf8'],
  ['#818cf8', '#c084fc'],
  ['#c084fc', '#f472b6'],
  ['#fb7185', '#fbbf24'],
  ['#fbbf24', '#fb923c'],
  ['#fef08a', '#fb7185'],
]

test('codex original keeps the six-tier palette', () => {
  for (const [a, b] of palette) {
    assert.ok(original.includes(a) && original.includes(b), `${a}/${b} missing from original`)
  }
})

test('codex fusion keeps the six-tier palette and every original effect', () => {
  for (const [a, b] of palette) {
    assert.ok(fusion.includes(a) && fusion.includes(b), `${a}/${b} missing from fusion`)
  }
  for (const name of ['es-flow', 'es-sheen', 'es-wave', 'es-breathe', 'es-spin', 'es-ring']) {
    assert.ok(fusion.includes('@keyframes ' + name), 'missing @keyframes ' + name)
  }
})

test('codex fusion adds parallax stars, nebula blooms and an in-fill arc ribbon', () => {
  assert.ok(fusion.includes('@keyframes es-aurora-drift'))
  assert.ok(fusion.includes('background-image:'), 'multi-layer background expected')
  assert.ok(fusion.includes('240px 100%, 240px 100%, 240px 100%'), 'three near star tiles expected')
  assert.ok(fusion.includes('160px 100%, 160px 100%'), 'two far star tiles expected')
  assert.ok(fusion.includes('300px 100%, 300px 100%, 300px 100%'), 'three nebula tiles expected')
  assert.ok(fusion.includes('ellipse 100% 100% at 50% 150%'), 'arc ribbon ring expected')
  assert.ok(fusion.includes('from { background-position: 0 0, 0 0, 0 0, 0 0, 0 0, 0% 50%, 0% 50%, 0% 50%, 0% 0%, 0% 0%, 0% 50%; }'), '11-layer start positions expected')
  assert.ok(fusion.includes('to   { background-position: -240px 0, -240px 0, -240px 0, 160px 0, 160px 0, -300px 50%, -300px 50%, -300px 50%, 0% 0%, 0% 0%, 200% 50%; }'), '11-layer end positions expected')
})

test('codex fusion downgrades motion for both OS and app preferences', () => {
  assert.ok(fusion.includes('prefers-reduced-motion: reduce'))
  assert.ok(fusion.includes('data-reduced-motion="true"'))
  assert.ok(fusion.includes('[class*="Range-"]') && fusion.includes('animation: none !important'))
})

test('codex injector defaults to the sibling stylesheet', () => {
  const inj = read('codex/inject.mjs')
  assert.ok(inj.includes("path.join(HERE, 'effort-slider.css')"))
})
