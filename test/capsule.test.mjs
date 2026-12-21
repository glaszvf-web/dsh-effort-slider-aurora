import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import { test } from 'node:test'

const src = fs.readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')

function boot(storage = new Map()) {
  let client
  const states = []
  let cursor = 0
  const react = {
    createElement: (component, props, ...children) => ({ component, props, children }),
    useRef: () => ({ current: null }),
    useState(init) {
      const i = cursor++
      if (!(i in states)) states[i] = init
      return [states[i], value => { states[i] = typeof value === 'function' ? value(states[i]) : value }]
    },
    useSyncExternalStore: (_, snapshot) => snapshot(),
    useEffect() {}, useLayoutEffect() {},
  }
  const localStorage = {
    getItem: key => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, value) => { storage.set(key, String(value)) },
  }
  vm.runInNewContext(src, {
    window: { __ModuleLoader__: { load(pkg) { client = pkg.factory(() => react) } }, localStorage,
      addEventListener() {}, removeEventListener() {}, innerWidth: 1280, innerHeight: 800 },
    document: { head: { append() {} }, createElement: () => ({ textContent: '' }),
      addEventListener() {}, removeEventListener() {}, body: {} },
    requestAnimationFrame: () => 1, cancelAnimationFrame() {},
  })
  const slots = new Map()
  client.apply({ effect() {}, slots: { inject: (_, fn) => fn(), register: (meta, render) => slots.set(meta.name, render) } })
  const reset = () => { cursor = 0; states.length = 0 }
  return { slots, storage, reset }
}

function info() {
  return { key: 'k', model: { name: 'demo' },
    levels: [{ id: 'high', label: '高' }, { id: 'max', label: 'Max' }],
    selected: { id: 'high', label: '高' }, strongest: { id: 'max', label: 'Max' }, pending: false }
}

test('entry store defaults to menu, persists capsule and falls back on bad values', () => {
  const storage = new Map()
  const { slots } = boot(storage)
  const seat = slots.get('conversation.input.right')({ sessionId: 'one' })
  const entry = seat.props.entryStore
  assert.equal(entry.snapshot(), 'menu')
  entry.select('capsule')
  assert.equal(entry.snapshot(), 'capsule')
  assert.equal(storage.get('dsh-codex-continuity.entry.v1'), 'capsule')
  entry.select('nonsense')
  assert.equal(entry.snapshot(), 'menu')
  entry.select('capsule')
  entry.onStorage({ key: 'dsh-codex-continuity.entry.v1', newValue: 'menu' })
  assert.equal(entry.snapshot(), 'menu')
  entry.onStorage({ key: null, newValue: 'capsule' })
  assert.equal(entry.snapshot(), 'capsule')
})

test('capsule chip renders only when the capsule entry is chosen', () => {
  const { slots, reset } = boot(new Map([['dsh-codex-continuity.entry.v1', 'capsule']]))
  const seat = slots.get('conversation.input.right')({ sessionId: 'one' })
  seat.props.store.set({ info: info() })
  reset()
  const el = seat.component(seat.props)
  const capsuleEl = el.children.find(child => child?.component?.name === 'LevelCapsule')
  assert.ok(capsuleEl, 'LevelCapsule should be rendered by Seat')
  reset()
  const chip = capsuleEl.component(capsuleEl.props)
  assert.equal(chip.props.className, 'dcc-capsule-wrap')
  const btn = chip.children[0]
  assert.equal(btn.props.className, 'dcc-capsule')
  assert.equal(btn.props['aria-haspopup'], 'dialog')
  assert.equal(btn.props['aria-expanded'], false)
  assert.ok(JSON.stringify(btn.children).includes('高'))
  capsuleEl.props.entry.select('menu')
  reset()
  assert.equal(capsuleEl.component(capsuleEl.props), null)
})

test('settings expose the entry choice and the capsule styles live in the sheet', () => {
  assert.ok(src.includes("'aria-label': '档位入口'"))
  assert.ok(src.includes('ENTRIES.map'))
  assert.ok(src.includes(".dcc-picker.dcc-capsule-pop[data-dcc-embedded]"))
})
