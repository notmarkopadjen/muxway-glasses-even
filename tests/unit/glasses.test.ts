// The glasses: a create or rebuild carries the short blocks whole, and the long ones as a space with their
// text following as an upgrade; one that was not sent is sent with the next page.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Glasses, LIGHT_BYTES, SHORT_LABEL_BYTES, emptyPage, heavy, shapeOf, type Block, type Page } from '../../src/glasses.ts'
import { byteLength } from '../../src/text.ts'

type Call = { kind: 'create' | 'rebuild' | 'upgrade'; texts: string[] }

function fakeBridge(fail: { upgrades: number } = { upgrades: 0 }) {
  const calls: Call[] = []
  const texts = (p: { textObject?: { content?: string }[] }) => (p.textObject ?? []).map((t) => t.content ?? '')
  return {
    calls,
    createStartUpPageContainer: async (p: never) => (calls.push({ kind: 'create', texts: texts(p) }), 0),
    rebuildPageContainer: async (p: never) => (calls.push({ kind: 'rebuild', texts: texts(p) }), true),
    textContainerUpgrade: async (u: { content?: string }) => {
      if (fail.upgrades > 0) {
        fail.upgrades--
        throw new Error('bridge down')
      }
      calls.push({ kind: 'upgrade', texts: [u.content ?? ''] })
      return true
    },
    updateImageRawData: async () => 0,
  }
}

const title: Block = { name: 'title', x: 0, y: 0, w: 356, h: 26, lines: ['◌ build · Claude'], level: 4 }
const body = (lines: string[]): Block => ({ name: 'body', x: 0, y: 28, w: 572, h: 224, lines, level: 3 })
const EIGHT = ['$ make', 'ok', '$ ls', 'a b c', '', '', '', '$ ']
function page(lines: string[], hint = 'the hint'): Page {
  return { ...emptyPage('dash'), hint, blocks: [title, body(lines)] }
}

test('heavy: more than one line, or one over the light bytes; blank text never', () => {
  assert.equal(heavy(title), false)
  assert.equal(heavy(body(EIGHT)), true)
  assert.equal(heavy(body(['', '', '', '', '', '', '', ''])), false, 'eight blank lines are a space either way')
  assert.equal(heavy({ ...title, lines: ['x'.repeat(LIGHT_BYTES)] }), false)
  assert.equal(heavy({ ...title, w: 2000, lines: ['x'.repeat(LIGHT_BYTES + 1)] }), true)
})

test('a create or rebuild carries the body as a space and its text follows as an upgrade; short blocks go whole', async () => {
  const bridge = fakeBridge()
  const g = new Glasses(bridge as never, () => {}, null)
  await g.show(page(EIGHT))
  assert.deepEqual(
    bridge.calls.map((c) => c.kind),
    ['create', 'upgrade'],
  )
  assert.deepEqual(bridge.calls[0].texts, ['the hint', '◌ build · Claude', ' '], 'the hint and the title whole, the body a space')
  assert.equal(bridge.calls[1].texts[0], EIGHT.join('\n'))
  // The same page again: nothing to send. A new line: one upgrade, no rebuild.
  bridge.calls.length = 0
  await g.show(page(EIGHT))
  assert.deepEqual(bridge.calls, [])
  await g.show(page([...EIGHT.slice(1), '$ make']))
  assert.deepEqual(
    bridge.calls.map((c) => c.kind),
    ['upgrade'],
  )
  // A geometry change: a rebuild with the body a space, then its text; a page of short blocks alone has no upgrade after.
  bridge.calls.length = 0
  const cols: Page = { ...emptyPage('dash'), hint: 'h', blocks: [{ ...title, w: 280 }, { ...title, name: 'title1', x: 288, w: 268 }] }
  await g.show(cols)
  assert.deepEqual(
    bridge.calls.map((c) => c.kind),
    ['rebuild'],
  )
  bridge.calls.length = 0
  await g.show(page(EIGHT))
  assert.deepEqual(
    bridge.calls.map((c) => c.kind),
    ['rebuild', 'upgrade'],
  )
  assert.equal(bridge.calls[0].texts[2], ' ')
  assert.equal(bridge.calls[1].texts[0], EIGHT.join('\n'))
})

test('an upgrade that fails leaves the block blank in the memory of the page, so the next apply sends it again', async () => {
  const fail = { upgrades: 1 }
  const bridge = fakeBridge(fail)
  const log: string[] = []
  const g = new Glasses(bridge as never, (m) => log.push(m), null)
  await g.show(page(EIGHT))
  assert.deepEqual(
    bridge.calls.map((c) => c.kind),
    ['create'],
  )
  assert.ok(log.some((m) => m.startsWith('draw failed')), log.join('|'))
  bridge.calls.length = 0
  await g.show(page(EIGHT))
  assert.deepEqual(
    bridge.calls.map((c) => c.kind),
    ['upgrade'],
  )
  assert.equal(bridge.calls[0].texts[0], EIGHT.join('\n'))
})

// --- the ladder ----------------------------------------------------------------------------
// The firmware refuses a page without a word. A refused page is tried again in simpler shapes
// until the device takes one, so the glasses always hold the view the app is on.

type Payload = {
  textObject?: { content?: string; containerName?: string }[]
  menuObject?: { menuItems?: { itemName?: string }[] }
}
type Sent = { kind: 'create' | 'rebuild' | 'upgrade'; texts: string[]; names: string[]; menu: string[]; ok: boolean }

/** A bridge that answers by a rule, the way the firmware refuses: without a word. */
function ruled(takes: (p: Payload) => boolean, takesText: (content: string) => boolean = () => true) {
  const sent: Sent[] = []
  const of = (p: Payload) => ({
    texts: (p.textObject ?? []).map((t) => t.content ?? ''),
    names: (p.textObject ?? []).map((t) => t.containerName ?? ''),
    menu: (p.menuObject?.menuItems ?? []).map((m) => m.itemName ?? ''),
  })
  return {
    sent,
    createStartUpPageContainer: async (p: Payload) => {
      const ok = takes(p)
      sent.push({ kind: 'create', ...of(p), ok })
      return ok ? 0 : 1
    },
    rebuildPageContainer: async (p: Payload) => {
      const ok = takes(p)
      sent.push({ kind: 'rebuild', ...of(p), ok })
      return ok
    },
    textContainerUpgrade: async (u: { content?: string; containerName?: string }) => {
      const ok = takesText(u.content ?? '')
      sent.push({ kind: 'upgrade', texts: [u.content ?? ''], names: [u.containerName ?? ''], menu: [], ok })
      return ok
    },
    updateImageRawData: async () => 0,
  }
}

const MENU = [
  { id: 3, label: 'Bottom' },
  { id: 9, label: 'Next pane' },
  { id: 12, label: 'Beside: a long pane name here' },
]
const withMenu = (lines: string[], hint = 'the hint'): Page => ({ ...page(lines, hint), menu: MENU })
const hasMenu = (p: Payload) => !!p.menuObject?.menuItems?.length

test('shapeOf: each shape gives one thing up, and every one keeps the hint and the corner', () => {
  const corner: Block = { name: 'gesture', x: 560, y: 0, w: 16, h: 28, lines: [''], level: 0, capture: true }
  const p: Page = { ...emptyPage('dash'), hint: 'h', blocks: [title, body(EIGHT), corner], menu: MENU }
  assert.equal(shapeOf(p, 'whole'), p)
  assert.deepEqual(
    shapeOf(p, 'short').menu.map((m) => m.label),
    ['Bottom', 'Next pane', 'Beside: a long pa…'],
  )
  assert.ok(byteLength(shapeOf(p, 'short').menu[2].label) <= SHORT_LABEL_BYTES)
  assert.deepEqual(shapeOf(p, 'no-menu').menu, [])
  assert.deepEqual(shapeOf(p, 'no-menu').blocks, p.blocks, 'no-menu touches the menu only')
  // Bare: the block with the most room on it, and the corner that takes the gestures.
  assert.deepEqual(
    shapeOf(p, 'bare').blocks.map((b) => b.name),
    ['body', 'gesture'],
  )
  // Plain: the first block's first line, which names where the wearer is.
  const plain = shapeOf(p, 'plain')
  assert.deepEqual(
    plain.blocks.map((b) => b.name),
    ['title', 'gesture'],
  )
  assert.deepEqual(plain.blocks[0].lines, ['◌ build · Claude'])
  for (const s of ['bare', 'plain'] as const) {
    assert.deepEqual(shapeOf(p, s).menu, [])
    assert.deepEqual(shapeOf(p, s).charts, [])
    assert.equal(shapeOf(p, s).hint, 'h')
  }
})

test('a page refused for its menu climbs down to no-menu, and that is how pages go out from then on', async () => {
  const log: string[] = []
  const b = ruled((p) => !hasMenu(p))
  const g = new Glasses(b as never, (m) => log.push(m), null)
  assert.equal(await g.show(page(EIGHT)), true, 'a page with no menu is taken: the create')
  b.sent.length = 0
  // The first two refusals send the same shape again: the OS refuses a rebuild while its own menu is on top.
  assert.equal(await g.show(withMenu(EIGHT)), false)
  assert.equal(await g.show(withMenu(EIGHT)), false)
  assert.equal(await g.show(withMenu(EIGHT)), false)
  assert.equal(await g.show(withMenu(EIGHT)), false)
  assert.equal(await g.show(withMenu(EIGHT)), true, 'no-menu is taken')
  g.close()
  const menus = b.sent.filter((c) => c.kind === 'rebuild').map((c) => c.menu.length)
  assert.deepEqual(menus, [3, 3, 3, 3, 0], 'whole, whole, whole, short, no-menu')
  assert.equal(b.sent.filter((c) => c.kind === 'rebuild')[3].menu[2], 'Beside: a long pa…', 'the fourth try cuts the labels')
  assert.ok(
    log.some((m) => m.includes('took the page without its menu')),
    log.join(' | '),
  )
  // The level holds: the next page of another view goes out with no menu and is taken at once.
  b.sent.length = 0
  assert.equal(await g.show({ ...withMenu(EIGHT, 'another view'), blocks: [title] }), true)
  assert.deepEqual(
    b.sent.filter((c) => c.kind === 'rebuild').map((c) => c.menu.length),
    [0],
    'one rebuild, no menu, no retry',
  )
  g.close()
})

test('two refusals and then a take: the page keeps its menu, and so does the next one', async () => {
  let refuse = 2
  const b = ruled((p) => (hasMenu(p) ? refuse-- <= 0 : true))
  const g = new Glasses(b as never, () => {}, null)
  await g.show(page(EIGHT))
  b.sent.length = 0
  assert.equal(await g.show(withMenu(EIGHT)), false)
  assert.equal(await g.show(withMenu(EIGHT)), false)
  assert.equal(await g.show(withMenu(EIGHT)), true)
  g.close()
  assert.deepEqual(
    b.sent.filter((c) => c.kind === 'rebuild').map((c) => c.menu.length),
    [3, 3, 3],
    'the shape never changed',
  )
})

test('a device that refuses everything ends at a page of one line, which still holds the view', async () => {
  const log: string[] = []
  const b = ruled((p) => (p.textObject ?? []).length === 0)
  const g = new Glasses(b as never, (m) => log.push(m), null)
  const corner: Block = { name: 'gesture', x: 560, y: 0, w: 16, h: 28, lines: [''], level: 0, capture: true }
  const p: Page = { ...emptyPage('dash'), hint: 'h', blocks: [title, body(EIGHT), corner], menu: MENU }
  for (let i = 0; i < 8; i++) assert.equal(await g.show(p), false)
  g.close()
  const shapes = b.sent.map((c) => c.names.join(','))
  assert.deepEqual(shapes.slice(0, 4), ['hint,b0,b1,b2', 'hint,b0,b1,b2', 'hint,b0,b1,b2', 'hint,b0,b1,b2'], 'whole three times, then short')
  assert.deepEqual(shapes[4], 'hint,b0,b1,b2', 'no-menu keeps every block')
  assert.deepEqual(shapes[5], 'hint,b0,b1', 'bare: the body and the corner')
  assert.deepEqual(shapes[6], 'hint,b0,b1', 'plain: one line and the corner')
  assert.deepEqual(shapes[7], shapes[6], 'the ladder ends there')
  assert.equal(b.sent[5].texts[1], ' ', 'bare carries the body as a space, its text to follow')
  assert.equal(b.sent[6].texts[1], '◌ build · Claude', 'plain carries its one line whole')
})

test('an upgrade the glasses refuse is halved until it lands, the newest lines kept', async () => {
  const b = ruled(
    () => true,
    (c) => c.split('\n').length <= 2,
  )
  const g = new Glasses(b as never, () => {}, null)
  await g.show(page(EIGHT))
  const ups = b.sent.filter((c) => c.kind === 'upgrade')
  assert.deepEqual(
    ups.map((c) => c.texts[0].split('\n').length),
    [8, 4, 2],
  )
  assert.equal(ups[2].texts[0], EIGHT.slice(-2).join('\n'))
  // Two lines are what the glasses hold, so the same page is sent again rather than taken for shown.
  b.sent.length = 0
  await g.show(page(EIGHT))
  assert.deepEqual(
    b.sent.map((c) => c.texts[0].split('\n').length),
    [8, 4, 2],
  )
  g.close()
})

test('an upgrade refused down to one line leaves the block blank and says so', async () => {
  const log: string[] = []
  const b = ruled(
    () => true,
    () => false,
  )
  const g = new Glasses(b as never, (m) => log.push(m), null)
  await g.show(page(EIGHT))
  g.close()
  assert.deepEqual(
    b.sent.filter((c) => c.kind === 'upgrade').map((c) => c.texts[0].split('\n').length),
    [8, 4, 2, 1],
  )
  assert.ok(
    log.some((m) => m.includes('refused at one line')),
    log.join(' | '),
  )
  assert.ok(
    log.some((m) => m.startsWith('upgrade b1 refused') && m.includes('8 lines')),
    log.join(' | '),
  )
})

test('the refused page is logged by what it carried: boxes, bytes and menu, never a block of text', async () => {
  const log: string[] = []
  const b = ruled((p) => !hasMenu(p))
  const g = new Glasses(b as never, (m) => log.push(m), null)
  await g.show(page(EIGHT))
  await g.show(withMenu(EIGHT))
  g.close()
  const line = log.find((m) => m.startsWith('rebuildPageContainer refused'))!
  assert.ok(line, log.join(' | '))
  assert.ok(line.includes('b1 0,28 572x224'), line)
  assert.ok(line.includes('menu 3:'), line)
  assert.ok(line.includes('"Bottom" 6 B'), line)
  assert.ok(!line.includes('make'), 'no block of text in the log: ' + line)
  assert.ok(!line.includes('◌ build'), 'no block of text in the log: ' + line)
})

test('a bare hint: the container without its box, and going between bare and boxed is a rebuild; its text alone is an upgrade', async () => {
  const boxes: { border: number; pad: number }[] = []
  const bridge = fakeBridge()
  const hintOf = (p: { textObject?: { containerName?: string; borderWidth?: number; paddingLength?: number }[] }) => {
    const h = (p.textObject ?? []).find((t) => t.containerName === 'hint')!
    boxes.push({ border: h.borderWidth ?? -1, pad: h.paddingLength ?? -1 })
  }
  const create = bridge.createStartUpPageContainer
  const rebuild = bridge.rebuildPageContainer
  bridge.createStartUpPageContainer = async (p: never) => (hintOf(p), create(p))
  bridge.rebuildPageContainer = async (p: never) => (hintOf(p), rebuild(p))
  const g = new Glasses(bridge as never, () => {}, null)
  await g.show({ ...page(EIGHT, '$ newest line'), hintBare: true })
  assert.deepEqual(boxes, [{ border: 0, pad: 0 }])
  bridge.calls.length = 0
  await g.show({ ...page(EIGHT, '$ a newer line'), hintBare: true })
  assert.deepEqual(bridge.calls, [{ kind: 'upgrade', texts: ['$ a newer line'] }])
  bridge.calls.length = 0
  await g.show(page(EIGHT, '» "run the tests again"'))
  assert.equal(bridge.calls[0].kind, 'rebuild')
  assert.equal(bridge.calls[0].texts[0], '» "run the tests again"')
  assert.equal(boxes[1].border, 1)
  bridge.calls.length = 0
  await g.show({ ...page(EIGHT, '$ newest line'), hintBare: true })
  assert.equal(bridge.calls[0].kind, 'rebuild')
  assert.equal(boxes[2].border, 0)
})
