// The phone pane: the only place a token is typed, a reply box for the
// pane open on the glasses, and a log of status codes, sizes and timings.
// Never a token, never pane content.

import { api } from './api.ts'
import { checkHubUrl, checkToken, dirEntry, parseHosts, type Host, type Pane, paneName } from './protocol.ts'
import { THEMES, forgetToken, getSettings, refusedQuery, saveSettings, type Settings, type Theme } from './settings.ts'
import { typed } from './text.ts'
import { isDone } from './views.ts'

export type Cls = '' | 'ok' | 'bad' | 'trace'

/** Lines the log keeps: forty, four hundred with the trace switch on. */
const LOG_LINES = 40
const TRACE_LINES = 400

const $ = (id: string) => document.getElementById(id)

export function plog(msg: string, cls: Cls = '') {
  const el = $('log')
  if (!el) return
  const line = document.createElement('div')
  if (cls) line.className = cls
  const t = new Date()
  const hh = String(t.getHours()).padStart(2, '0')
  const mm = String(t.getMinutes()).padStart(2, '0')
  const ss = String(t.getSeconds()).padStart(2, '0')
  line.textContent = `${hh}:${mm}:${ss} ${msg}`
  el.prepend(line)
  const keep = getSettings().detail ? TRACE_LINES : LOG_LINES
  while (el.childElementCount > keep) el.lastElementChild?.remove()
}

function say(id: string, text: string, cls: Cls = '') {
  const el = $(id)
  if (!el) return
  el.textContent = text
  el.className = 'status ' + cls
}

export interface PhoneHooks {
  onSaved: (s: Settings) => void
  send: (text: string, enter: boolean) => Promise<string>
  /** The text as a mail for the pane the glasses aim at, confirmed there. */
  mail: (text: string) => Promise<string>
}

/** The page's colours: the guideline's tokens, by the theme's name on the root. */
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
}

export function mountPhone(hooks: PhoneHooks) {
  const hub = $('hub') as HTMLInputElement | null
  const token = $('token') as HTMLInputElement | null
  const every = $('every') as HTMLInputElement | null
  const lines = $('lines') as HTMLInputElement | null
  const charset = $('charset') as HTMLSelectElement | null
  const lens = $('lens') as HTMLInputElement | null
  const voice = $('voice') as HTMLInputElement | null
  const detail = $('detail') as HTMLInputElement | null
  const brief = $('brief') as HTMLInputElement | null
  const theme = $('theme') as HTMLSelectElement | null
  const reply = $('reply') as HTMLTextAreaElement | null
  if (!hub || !token || !every || !lines || !charset || !lens || !voice || !detail || !brief || !theme || !reply) return

  const fill = () => {
    const s = getSettings()
    hub.value = s.hub
    token.value = ''
    token.placeholder = s.token ? 'stored' : 'paste the token'
    every.value = String(s.every)
    lines.value = String(s.lines)
    charset.value = s.charset
    lens.checked = s.lens
    voice.checked = s.voice
    brief.checked = s.brief
    detail.checked = s.detail
    theme.value = s.theme
    applyTheme(s.theme)
    say('conn', s.token ? 'token stored · not tested yet' : 'no token yet', s.token ? '' : 'bad')
  }
  fill()
  if (refusedQuery(window.location)) say('conn', 'settings in the URL are ignored here: type them below', 'bad')

  $('save')?.addEventListener('click', async () => {
    const u = checkHubUrl(hub.value)
    if ('error' in u) return say('conn', u.error, 'bad')
    const next: Partial<Settings> = { hub: u.url, every: Number(every.value), lines: Number(lines.value), charset: charset.value === 'utf-8' ? 'utf-8' : 'latin1', lens: lens.checked, voice: voice.checked, brief: brief.checked, detail: detail.checked, theme: THEMES.includes(theme.value as Theme) ? (theme.value as Theme) : 'amber' }
    if (token.value.trim()) {
      const t = checkToken(token.value)
      if ('error' in t) return say('conn', t.error, 'bad')
      next.token = t.token
    } else if (!getSettings().token) {
      return say('conn', 'paste a token', 'bad')
    }
    const s = await saveSettings(next)
    fill()
    plog('settings saved')
    hooks.onSaved(s)
    await test()
  })
  $('test')?.addEventListener('click', test)
  // The log to the clipboard, oldest line first, from the click; the page's own copy command where the WebView has no clipboard API.
  $('copy')?.addEventListener('click', async () => {
    const el = $('log')
    const rows = el ? [...el.children].map((c) => c.textContent ?? '').reverse() : []
    if (!rows.length) return say('copied', 'nothing to copy', 'bad')
    const text = rows.join('\n') + '\n'
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.left = '-1000px'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      if (!ok) return say('copied', 'copy failed: select the log by hand', 'bad')
    }
    say('copied', `copied ${rows.length} lines`, 'ok')
  })
  $('forget')?.addEventListener('click', async () => {
    await forgetToken()
    fill()
    plog('token forgotten')
    hooks.onSaved(getSettings())
  })
  const sendReply = async (enter: boolean) => {
    const text = typed(reply.value)
    if (!text) return say('sent', 'nothing to send', 'bad')
    say('sent', 'sending…')
    const err = await hooks.send(text, enter)
    if (err) return say('sent', err, 'bad')
    reply.value = ''
    say('sent', enter ? 'sent, with Enter' : 'typed, without Enter', 'ok')
  }
  $('send')?.addEventListener('click', () => void sendReply(true))
  $('type')?.addEventListener('click', () => void sendReply(false))
  // The theme follows the select at once; it is kept with save.
  theme.addEventListener('change', () => applyTheme(THEMES.includes(theme.value as Theme) ? (theme.value as Theme) : 'amber'))
  $('mail')?.addEventListener('click', async () => {
    const text = typed(reply.value)
    if (!text) return say('sent', 'nothing to mail', 'bad')
    say('sent', 'asking on the glasses…')
    const err = await hooks.mail(text)
    if (err) return say('sent', err, 'bad')
    reply.value = ''
    say('sent', 'confirm the mail on the glasses', 'ok')
  })

  async function test() {
    say('conn', 'testing…')
    const t0 = Date.now()
    try {
      const a = await api.me()
      let name = 'token'
      try {
        const me = JSON.parse(a.body) as { name?: unknown; write?: unknown }
        if (typeof me.name === 'string') name = `token "${me.name.slice(0, 40)}"`
        if (Array.isArray(me.write) && me.write.length === 0) name += ', read-only'
      } catch {
        /* not JSON: an older hub */
      }
      let voiceNote = ''
      try {
        await api.transcribeProbe()
        voiceNote = ' · spoken replies available'
      } catch {
        voiceNote = ' · no transcriber on the hub'
      }
      // The hosts say whether brief answers can be offered; an older hub's list has no flag and the setting stays hidden.
      try {
        offerBrief(parseHosts((await api.hosts()).body))
      } catch {
        /* the listing says it again when the glasses read it */
      }
      say('conn', `hub answered in ${Date.now() - t0} ms · ${name}${voiceNote}`.slice(0, 160), 'ok')
      plog(`GET me ${a.status} ${Date.now() - t0} ms`, 'ok')
    } catch (e) {
      const msg = (e as Error)?.message || String(e)
      say('conn', 'failed: ' + msg, 'bad')
      plog('GET me failed: ' + msg, 'bad')
    }
  }
}

/** Whether any host takes the wish for a brief answer: the setting is offered only then. */
export function offersBrief(hosts: Host[]): boolean {
  return hosts.some((h) => h.brief)
}

/** The brief answers setting shown or hidden, by the hosts as last listed. */
export function offerBrief(hosts: Host[]) {
  const row = $('brief-row')
  if (row) row.hidden = !offersBrief(hosts)
}

/**
 * Which pane the reply box talks to, and which one a mail would go to. The phone has colour, so the line leads
 * with the marks the glass can only spell: the bar of the pane's directory in the table's hue, and the check of a
 * turn that ended in an outlined chip. Both are classes of the page's stylesheet: its policy takes no inline style.
 */
export function showOpenPane(pane: Pane | null, mailTo: Pane | null = null) {
  const el = $('to')
  if (!el) return
  const typing = pane ? `to ${paneName(pane)} (${pane.command})${pane.writable ? '' : ' · read-only'}` : 'open a pane on the glasses first'
  el.textContent = ''
  const entry = pane ? dirEntry(pane.cwd) : -1
  if (entry >= 0) {
    const bar = document.createElement('span')
    bar.className = `dir d${entry}`
    bar.textContent = '▌'
    el.append(bar)
  }
  if (pane && isDone(pane)) {
    const chip = document.createElement('span')
    chip.className = 'chip'
    chip.textContent = '✓'
    el.append(chip)
  }
  el.append(mailTo ? `${typing} · mail to ${paneName(mailTo)}` : typing)
}
