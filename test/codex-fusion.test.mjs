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

test('codex fusion embeds the real DSH sky SVGs, aurora ellipses and flow', () => {
  assert.ok(fusion.includes('@keyframes es-near-scroll'))
  assert.ok(fusion.includes('@keyframes es-far-scroll'))
  assert.ok(fusion.includes('@keyframes es-aur-scroll'))
  assert.ok(fusion.includes('@keyframes es-flow-x'))
  const svgs = [...fusion.matchAll(/data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)/g)]
  assert.equal(svgs.length, 2, 'two embedded SVG layers expected')
  const decoded = svgs.map(m => Buffer.from(m[1], 'base64').toString('utf8'))
  for (const svg of decoded) {
    assert.ok(svg.includes('viewBox="0 0 480 24"'), '480x24 viewBox expected')
    assert.equal((svg.match(/stroke-width=/g) || []).length, 8, '8 wave strokes expected')
    assert.ok(svg.includes('translate(240 0)'), 'second tile expected')
  }
  const all = decoded.join('')
  assert.ok(all.includes('M0 -2.5 Q.24 -.3 2.2 0'), 'four-point sparkle path expected')
  assert.equal((all.match(/<circle|<path opacity/g) || []).length, 48 + 28, 'far 24 + near 14 stars, doubled per layer')
  assert.ok(fusion.includes('radial-gradient(ellipse 27% 135% at 33% 24%'), 'aurora halo expected')
  assert.ok(fusion.includes('radial-gradient(ellipse 17% 115% at 78% 78%'), 'aurora light expected')
  assert.ok(fusion.includes('radial-gradient(ellipse 17% 95% at 58% 95%'), 'aurora shade expected')
  assert.ok(fusion.includes('background-size: 480px 100%, 480px 100%, 300px 100%, 300px 100%, 300px 100%, 200% 100% !important;'))
  assert.equal((fusion.match(/@property --es-/g) || []).length, 7, '3 color + 4 motion properties expected')
})


test('codex fusion paces the sky by effort level and fast mode', () => {
  assert.ok(fusion.includes('--es-level-pace: 1; --es-sky-ease: linear;'))
  for (const pair of [['0', '1.5'], ['1', '1.25'], ['2', '1'], ['3', '.82'], ['4', '.68'], ['5', '.56']]) {
    assert.ok(fusion.includes(`:has([aria-valuenow="${pair[0]}"]) [class*="Range-"] { --es-level-pace: ${pair[1]}; }`), 'level ' + pair[0] + ' pace')
  }
  assert.ok(fusion.includes('es-near-scroll calc(7s * var(--es-pace)) var(--es-sky-ease, linear) infinite'))
  assert.ok(fusion.includes('es-far-scroll calc(21s * var(--es-pace)) var(--es-sky-ease, linear) infinite'))
  assert.ok(fusion.includes('es-aur-scroll calc(10.5s * var(--es-pace)) var(--es-sky-ease, linear) infinite'))
  assert.ok(fusion.includes(':has([data-fast-mode="true"]) [class*="Range-"]'))
  assert.ok(fusion.includes('calc(var(--es-level-pace, 1) * var(--es-fast-pace, .8))'))
  assert.ok(fusion.includes('--es-sky-ease: cubic-bezier(.45, 0, .55, 1);'))
})

test('fast mode hides the native Field/canvas lens in both Codex skins', () => {
  const rule = '[data-model-picker-power-slider] [class*="Field-"] { display: none !important; }'
  assert.ok(original.includes(rule), 'original skin must hide the fast-mode canvas lens')
  assert.ok(fusion.includes(rule), 'fusion skin must hide the fast-mode canvas lens')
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
