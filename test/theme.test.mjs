import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import { test } from 'node:test'

const src = fs.readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')

// Exercise the registered slot and its layout effects without a desktop profile.
function mount({ claude = true, native = false } = {}) {
  const states = [], effects = [], handlers = new Map(), slots = new Map()
  const root = {
    closest: selector => {
      if (native && selector === '[data-model-menu]') return host
      if (claude && selector === '.dsh-claude-model-popover') return popover
      return null
    },
    contains: target => target.inside,
    dispatchEvent: event => events.push(event.type),
  }
  const events = [], observers = {}
  const popover = { open: true, getAttribute: () => String(popover.open) }
  const host = {
    querySelector: () => ({ querySelector: () => true }),
    setAttribute: (name, value) => { host[name] = value },
    removeAttribute: name => { delete host[name] },
  }
  let cursor = 0, client
  const react = {
    createElement: (component, props, ...children) => ({ component, props, children }),
    useRef: () => ({ current: root }),
    useState(init) {
      const i = cursor++
      if (!(i in states)) states[i] = init
      return [states[i], value => { states[i] = value }]
    },
    useSyncExternalStore: (_, snapshot) => snapshot(),
    useEffect() {}, useLayoutEffect: fn => effects.push(fn),
  }
  function observer(name) {
    return class {
      constructor(cb) { observers[name] = cb }
      observe() {}
      disconnect() { delete observers[name] }
    }
  }
  vm.runInNewContext(src, {
    window: {
      __ModuleLoader__: { load(pkg) { client = pkg.factory(() => react) } },
      addEventListener: (key, cb) => handlers.set(key, cb),
      removeEventListener: key => handlers.delete(key),
    },
    ResizeObserver: observer('resize'), MutationObserver: observer('mutation'),
    requestAnimationFrame: () => 1, cancelAnimationFrame() {}, Event,
  })
  client.apply({
    effect() {},
    slots: { inject: (_, fn) => fn(), register: (meta, render) => slots.set(meta.name, render) },
  })
  const menu = slots.get('conversation.input.model.options')({ sessionId: 'demo' })
  const { store } = menu.props
  store.set({ info: { key: 'a', model: { name: 'demo' }, selected: { id: 'max', label: 'Max' } } })
  const render = () => {
    cursor = 0
    effects.length = 0
    return menu.component(menu.props)
  }
  render()
  const cleanup = effects.map(fn => fn())
  return { render, store, observers, handlers, popover, host, events, dispose: () => cleanup.forEach(fn => fn?.()) }
}

test('a theme-provided options container renders the rail without a native model button', () => {
  for (const claude of [true, false]) {
    const t = mount({ claude })
    const menu = t.render()
    assert.equal(menu.props['data-dcc-embedded'], true)
    const [, settings, rail] = menu.children[0].children
    assert.equal(settings.props['aria-label'], '莫比乌斯模式设置')
    assert.equal(rail.component.name, 'Rail')
    settings.props.onClick()
    assert.equal(t.render().children[0].props.native, null)
    assert.equal(t.handlers.has('keydown'), claude)
    t.dispose()
  }
})

test('Claude menu relayout and typed settings are scoped to the open portal and cleaned up', () => {
  const t = mount()
  t.observers.resize()
  assert.deepEqual(t.events, ['scroll'])
  const typed = (key, inside, input, ctrlKey = false) => {
    let stopped = false
    t.handlers.get('keydown')({ key, ctrlKey, target: { inside, matches: () => input },
      stopPropagation: () => { stopped = true } })
    return stopped
  }
  assert.equal(typed('1', true, true), true)
  assert.equal(typed('1', false, true), false)
  assert.equal(typed('x', true, false), false)
  assert.equal(typed('v', true, true, true), false)
  assert.equal(typed('Tab', true, true), false)
  t.render().children[0].children[1].props.onClick()
  t.popover.open = false
  t.observers.mutation()
  t.observers.resize()
  assert.equal(typed('1', true, true), false)
  assert.deepEqual(t.events, ['scroll'])
  assert.equal(t.render().children[0].props.className, 'dcc-main')
  t.dispose()
  assert.equal(t.handlers.size, 0)
  assert.deepEqual(t.observers, {})
})

test('native DSH retains the model-list control and restores its own menu on teardown', () => {
  const t = mount({ native: true, claude: false })
  const menu = t.render()
  assert.equal(menu.props['data-dcc-embedded'], undefined)
  assert.equal(menu.children[0].children[1].props['aria-label'], '切换模型')
  assert.equal(t.host['data-dcc-view'], 'main')
  assert.equal(t.handlers.size, 0)
  t.dispose()
  assert.equal(t.host['data-dcc-view'], undefined)
})

test('aurora theme keeps the Claude Code codex-effort-slider elements', () => {
  assert.match(src, /const THEMES = .*'aurora', '极光六色'/)
  for (const token of ['@property --dcc-es-a', '--dcc-es-b', '--dcc-es-glow', 'aria-valuenow="0"', 'aria-valuenow="5"', 'conic-gradient', 'es-flow', 'es-sheen', 'es-wave', 'es-spin', 'es-breathe', 'es-ring', 'background-clip:text', 'drop-shadow(0 0 7px var(--dcc-es-glow))', 'radial-gradient(circle at 32% 28%', 'data-tone="infinite"']) assert.ok(src.includes(token), 'missing: ' + token)
})

test('every active effort tier shows both sky streams at full strength', () => {
  assert.match(src, /\.dcc-sky \.dcc-far\{color:var\(--dcc-crest\);animation-duration:21s;animation-delay:-6\.9s;opacity:\.9\}/)
  assert.match(src, /\.dcc-sky \.dcc-near\{color:var\(--dcc-crest\);animation-delay:-1\.3s\}/)
  assert.match(src, /\.dcc-rail\[data-tone="normal"\] \.dcc-sky,\.dcc-rail\[data-tone="strong"\] \.dcc-sky\{opacity:1\}/)
  assert.ok(!/\.dcc-rail\[data-tone="(normal|strong)"\] \.dcc-sky\{opacity:\.(45|78)\}/.test(src), 'normal/strong dimming must stay gone')
  assert.ok(src.includes("current('far', 'c35 0 44 -8 80 -8 s46 15 85 15 s48 -7 75 -7 '") && src.includes("current('near', 'c20 0 36 6 56 6 s36 -12 70 -12 s34 10 58 10 s30 -4 56 -4 '"))
})

