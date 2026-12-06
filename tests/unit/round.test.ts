// The app against a stand-in hub: a text carries the wish for a brief
// answer only by the rules, a key never; + pane asks where and what, and
// the split's body is the pick and nothing else.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { OsEventTypeList, type EvenHubEvent } from '@evenrealities/even_hub_sdk'
import { App } from '../../src/app.ts'
import { saveSettings } from '../../src/settings.ts'
import { MENU } from '../../src/views.ts'

const sys = (eventType: OsEventTypeList): EvenHubEvent => ({ sysEvent: { eventType } as never })
const pick = (i: number): EvenHubEvent => ({ listEvent: { eventType: OsEventTypeList.CLICK_EVENT, currentSelectItemIndex: i } as never })
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function fakeBridge() {
  const b = {
    cb: null as ((e: EvenHubEvent) => void) | null,
    pages: [] as unknown[],
    onEvenHubEvent(cb: (e: EvenHubEvent) => void) {
      b.cb = cb
      return () => {}
    },
    createStartUpPageContainer: async (p: unknown) => (b.pages.push(p), 0),
    rebuildPageContainer: async (p: unknown) => (b.pages.push(p), true),
    updateImageRawData: async () => 0,
    upgrades: [] as string[],
    textContainerUpgrade: async (u: { content?: string }) => (b.upgrades.push(u.content ?? ''), true),
    shutDownPageContainer: async () => true,
    setLocalStorage: async () => true,
    getLocalStorage: async () => '',
    audioControl: async () => true,
  }
  return b
}

interface Hub {
  host: Record<string, unknown>
  panes: Record<string, unknown>[]
  /** The status a split answers with. */
  split?: number
}

function fakeHub(h: Hub) {
  const posts: { path: string; body: unknown }[] = []
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
  const fetch = async (url: string | URL, init?: RequestInit): Promise<Response> => {
    const u = new URL(String(url))
    if (init?.method === 'POST') posts.push({ path: u.pathname, body: typeof init.body === 'string' ? JSON.parse(init.body) : null })
    if (u.pathname === '/v1/events') {
      if (u.searchParams.has('wait')) await sleep(200)
      return json({ events: [], next: 1 })
    }
    if (u.pathname === '/v1/hosts') return json({ hosts: [{ name: 'alice-laptop', online: true, ...h.host }] })
    if (u.pathname === '/v1/panes') return json({ panes: h.panes })
    if (u.pathname.endsWith('/input')) return new Response('$ \n', { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', ETag: '"e"' } })
    if (u.pathname.startsWith('/v1/windows/')) {
      if (h.split && h.split !== 201) return json({ error: 'bad_input' }, h.split)
      // The listing has the new pane from here on, as the host's would.
      const made = { address: 'alice-laptop/work/0.1', mode: 'write', command: 'bash', title: 'new', pane_id: '%9', session: 'work', window_index: 0 }
      if (!h.panes.some((p) => p.pane_id === '%9')) h.panes = h.panes.concat(made)
      return json({ pane: made }, 201)
    }
    if (u.pathname.startsWith('/v1/panes/')) return new Response('$ make\nok\n$ \n', { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', ETag: '"v1"' } })
    return json({ error: 'not_found' }, 404)
  }
  return { posts, fetch }
}

const PANE = (extra: Record<string, unknown> = {}) => ({ address: 'alice-laptop/work/0.0', mode: 'write', command: 'claude', title: 'build', pane_id: '%3', session: 'work', window_index: 0, width: 80, height: 24, activity: 1, ...extra })

/** The app with the first pane of the list open. */
async function onPane(h: Hub, settings: Record<string, unknown> = {}) {
  const hub = fakeHub(h)
  globalThis.fetch = hub.fetch as typeof fetch
  await saveSettings({ hub: 'http://127.0.0.1:1', token: 'mxt_' + 'd'.repeat(43), every: 3, voice: false, brief: true, ...settings })
  const bridge = fakeBridge()
  const lines: string[] = []
  const app = new App(bridge as never, (m) => lines.push(m), null)
  const hosts: boolean[] = []
  app.onHosts = (list) => hosts.push(list.some((x) => x.brief))
  await app.start()
  await sleep(150)
  bridge.cb!({ textEvent: { eventType: OsEventTypeList.SCROLL_BOTTOM_EVENT } as never })
  await sleep(150)
  bridge.cb!(sys(OsEventTypeList.CLICK_EVENT))
  await sleep(300)
  const items = () => (bridge.pages[bridge.pages.length - 1] as { listObject?: { itemContainer: { itemName: string[] } }[] }).listObject?.[0].itemContainer.itemName ?? []
  const drawn = () => bridge.upgrades.concat(bridge.pages.map((p) => JSON.stringify(p))).join('\n')
  const done = async () => {
    app.stop()
    await sleep(400)
  }
  return { hub, bridge, app, lines, hosts, items, drawn, done }
}

const inputs = (hub: ReturnType<typeof fakeHub>) => hub.posts.filter((p) => p.path.endsWith('/input')).map((p) => p.body)

test('brief answers: a text to an AI CLI on a host that lists the flag carries it, the Enter after it never does', async () => {
  const t = await onPane({ host: { brief: true }, panes: [PANE()] })
  try {
    assert.equal(await t.app.sendText('why did the build fail', true), '')
    assert.deepEqual(inputs(t.hub), [{ text: 'why did the build fail', brief: true }, { key: 'Enter' }])
    // The phone pane was told that a host lists the flag.
    assert.deepEqual([...new Set(t.hosts)], [true])
    // A fixed answer is a text and a key: the same rule.
    t.bridge.cb!(sys(OsEventTypeList.CLICK_EVENT)) // the answers
    await sleep(150)
    t.bridge.cb!(pick(t.items().indexOf('y, Enter')))
    await sleep(150)
    t.bridge.cb!(pick(1)) // Confirm
    await sleep(300)
    assert.deepEqual(inputs(t.hub).slice(2), [{ text: 'y', brief: true }, { key: 'Enter' }])
    // A key alone.
    t.bridge.cb!(sys(OsEventTypeList.CLICK_EVENT))
    await sleep(150)
    t.bridge.cb!(pick(t.items().indexOf('Esc')))
    await sleep(150)
    t.bridge.cb!(pick(1))
    await sleep(300)
    assert.deepEqual(inputs(t.hub).slice(4), [{ key: 'Escape' }])
    assert.ok(!inputs(t.hub).some((b) => 'key' in (b as object) && 'brief' in (b as object)), 'a key carried the flag')
  } finally {
    await t.done()
  }
})

test('brief answers: not with the setting off, not to a shell, not to a host without the flag or with a flag that is not true', async () => {
  for (const [what, h, settings] of [
    ['the setting off', { host: { brief: true }, panes: [PANE()] }, { brief: false }],
    ['a shell', { host: { brief: true }, panes: [PANE({ command: 'bash' })] }, {}],
    ['a host without the flag', { host: {}, panes: [PANE()] }, {}],
    ['a flag of yes', { host: { brief: 'yes' }, panes: [PANE()] }, {}],
  ] as [string, Hub, Record<string, unknown>][]) {
    const t = await onPane(h, settings)
    try {
      assert.equal(await t.app.sendText('why did the build fail', true), '', what)
      assert.deepEqual(inputs(t.hub), [{ text: 'why did the build fail' }, { key: 'Enter' }], what)
    } finally {
      await t.done()
    }
  }
})

const MUX = '/home/alice/src/muxway'
const OTHER = '/home/alice/src/other'
const TWO = [PANE({ cwd: MUX, activity: 5 }), PANE({ address: 'alice-laptop/work/1.0', pane_id: '%4', window_index: 1, title: 'other', cwd: OTHER, activity: 9 })]
const splits = (hub: ReturnType<typeof fakeHub>) => hub.posts.filter((p) => p.path.startsWith('/v1/windows/'))

test('+ pane asks where and what: a directory and a starter go in the body, the confirmation names them, the last choice leads next time', async () => {
  const t = await onPane({ host: { cwd: true, home: true, start: true, starters: ['claude', 'codex'] }, panes: TWO })
  try {
    t.bridge.cb!({ menuItemClickEvent: { itemID: MENU.split } as never })
    await sleep(200)
    assert.deepEqual([t.items()[0], t.items()[2], t.items().length], ['here · f /home/alice/src/muxway', '~ home', 3])
    assert.ok(/^[a-l] \/home\/alice\/src\/other$/.test(t.items()[1]), t.items()[1])
    t.bridge.cb!(pick(1))
    await sleep(200)
    assert.deepEqual(t.items(), ['shell', 'Claude', 'Codex'])
    t.bridge.cb!(pick(2))
    await sleep(200)
    assert.deepEqual(t.items(), ['Cancel', 'Confirm'])
    assert.ok(t.drawn().includes('start Codex in /home/alice/src/other, beside'), 'the confirmation does not name the pick')
    assert.equal(splits(t.hub).length, 0, 'something was made before Confirm')
    t.bridge.cb!(pick(1))
    await sleep(400)
    assert.deepEqual(splits(t.hub), [{ path: '/v1/windows/alice-laptop/work/0/panes', body: { direction: 'h', dir: OTHER, start: 'codex' } }])
    // The log names the kind of place and the word, never the path.
    assert.ok(t.lines.some((l) => l.endsWith(' · dir · codex')), t.lines.join('\n'))
    assert.ok(!t.lines.some((l) => l.includes(OTHER) || l.includes(MUX)), 'a path is in the log')
    // What was begun with last leads the start page the next time.
    t.bridge.cb!({ menuItemClickEvent: { itemID: MENU.split } as never })
    await sleep(200)
    t.bridge.cb!(pick(0))
    await sleep(200)
    assert.deepEqual(t.items(), ['Codex', 'shell', 'Claude'])
  } finally {
    await t.done()
  }
})

test('+ pane: here sends the held pane\'s directory where the host takes one, the shell no start; home sends home alone; Cancel and a double tap send nothing', async () => {
  const t = await onPane({ host: { cwd: true, home: true, start: true, starters: ['claude'] }, panes: TWO })
  try {
    const plus = async (where: number, start: number, confirm: number) => {
      t.bridge.cb!({ menuItemClickEvent: { itemID: MENU.split } as never })
      await sleep(200)
      t.bridge.cb!(pick(where))
      await sleep(200)
      t.bridge.cb!(pick(start))
      await sleep(200)
      t.bridge.cb!(pick(confirm))
      await sleep(400)
    }
    await plus(2, 0, 0) // home, shell, Cancel
    assert.equal(splits(t.hub).length, 0)
    t.bridge.cb!({ menuItemClickEvent: { itemID: MENU.split } as never })
    await sleep(200)
    t.bridge.cb!(sys(OsEventTypeList.DOUBLE_CLICK_EVENT)) // back from the where page
    await sleep(200)
    assert.equal(splits(t.hub).length, 0)
    await plus(2, 0, 1) // home, shell
    assert.deepEqual(splits(t.hub).at(-1)!.body, { direction: 'h', home: true })
  } finally {
    await t.done()
  }
  const u = await onPane({ host: { cwd: true, home: true }, panes: TWO })
  try {
    u.bridge.cb!({ menuItemClickEvent: { itemID: MENU.split } as never })
    await sleep(200)
    u.bridge.cb!(pick(0)) // here; no starters, so the confirmation is next
    await sleep(200)
    assert.deepEqual(u.items(), ['Cancel', 'Confirm'])
    assert.ok(u.drawn().includes('one more pane here, beside'))
    u.bridge.cb!(pick(1))
    await sleep(400)
    // The hub splits from the window's active pane: here says the held pane's directory, so the pane starts where the row said.
    assert.deepEqual(splits(u.hub).at(-1)!.body, { direction: 'h', dir: MUX })
  } finally {
    await u.done()
  }
})

test('+ pane on a host without the flags asks nothing and sends no field; a refusal is said and nothing opens', async () => {
  const t = await onPane({ host: {}, panes: TWO })
  try {
    t.bridge.cb!({ menuItemClickEvent: { itemID: MENU.split } as never })
    await sleep(200)
    assert.deepEqual(t.items(), ['Cancel', 'Confirm'])
    assert.ok(t.drawn().includes('one more pane beside'))
    t.bridge.cb!(pick(1))
    await sleep(400)
    assert.deepEqual(splits(t.hub), [{ path: '/v1/windows/alice-laptop/work/0/panes', body: { direction: 'h' } }])
  } finally {
    await t.done()
  }
  const r = await onPane({ host: { cwd: true }, panes: TWO, split: 400 })
  try {
    r.bridge.cb!({ menuItemClickEvent: { itemID: MENU.split } as never })
    await sleep(200)
    r.bridge.cb!(pick(1)) // the other directory
    await sleep(200)
    r.bridge.cb!(pick(1))
    await sleep(400)
    assert.deepEqual(splits(r.hub).at(-1)!.body, { direction: 'h', dir: OTHER })
    assert.ok(r.drawn().includes('refused by the hub'), 'the refusal was not said')
    assert.ok(!r.drawn().includes('work/0.1'), 'a pane opened after a refusal')
  } finally {
    await r.done()
  }
})
