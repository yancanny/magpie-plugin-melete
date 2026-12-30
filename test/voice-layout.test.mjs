import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('../dist/client.js', import.meta.url), 'utf8')
let module
const React = {
  Component: class {},
  createElement: (type, props, ...children) => ({ type, props, children }),
  useEffect() {}, useRef: value => ({ current: value }), useMemo: fn => fn(),
  useState: value => [typeof value === 'function' ? value() : value, () => {}],
}
const window = { __ModuleLoader__: { load: definition => { module = definition } } }
const marker = '    // ---------- 主面板 ----------'
runInNewContext(source.replace(marker, '    return { balanceVoiceKinds };\n' + marker), {
  window, navigator: { language: 'en' },
})
const { balanceVoiceKinds } = module.factory(() => React)

test('released citation links and context clicks stay intact, and no cross-card pager remains', () => {
  assert.match(source, /\.mel-cite-link \{/)
  assert.doesNotMatch(source, /mel-evidence-pager|aria-keyshortcuts': 'Arrow(?:Left|Right)/)
  assert.match(source, /onClick: ev => \{ ev\.stopPropagation\(\); setActiveWhere\(activeWhere === e\.where/)
})

test('voice pool balances AI and friend cards without removing any voice', () => {
  const ai = Array.from({ length: 52 }, (_, i) => ({ id: 'ai-' + i, kind: 'AI' }))
  const friends = Array.from({ length: 10 }, (_, i) => ({ id: 'friend-' + i, kind: '朋友的回答' }))
  const balanced = balanceVoiceKinds([...ai, ...friends])
  const isAi = v => !v.kind || /^AI/i.test(v.kind)
  assert.equal(balanced.length, 104)
  assert.equal(balanced.filter(isAi).length, 52)
  assert.equal(balanced.filter(v => !isAi(v)).length, 52)
  assert.deepEqual([...new Set(balanced.filter(v => !isAi(v)).map(v => v.id))].sort(), friends.map(v => v.id).sort())
})

test('the add-card entry, form, and rendered subtitle are gone', () => {
  assert.doesNotMatch(source, /showAddVoice|addVoiceModal|customVoices/)
  assert.ok(!source.includes("t('voicesSub'"))
  assert.ok(!source.includes("t('voicesAdd'"))
})

test('domain definition card CSS rules and high-specificity history select override stay intact', () => {
  for (const cls of ['mel-def-trio', 'mel-def-card', 'mel-def-pat', 'mel-def-inner', 'mel-def-kicker', 'mel-def-dot', 'mel-def-head', 'mel-def-title', 'mel-def-code', 'mel-def-tagline', 'mel-def-traits', 'mel-def-trait', 'mel-def-axes', 'mel-def-axis', 'mel-def-track', 'mel-def-lbl', 'mel-def-mini-foot']) {
    assert.ok(new RegExp(`\\.${cls}\\b[^\\n]*\\{`).test(source), `missing CSS rule for .${cls}`)
  }
  assert.match(source, /\.mel-def-card\.is-mini\s*\{/)
  assert.match(source, /\.mel \.mel-history-select\s*\{[^}]*padding:\s*0 10px;/)
  assert.match(source, /\.mel \.mel-year-select\s*\{/)
})

test('cover merges into Memory Space opening card with divider and hides on other tabs', () => {
  assert.doesNotMatch(source, /step !== 'portrait' && step !== 'letter'/)
  assert.match(source, /function MemorySpaceView\(\{ review, lang, onJumpCollab, coverHeader = null \}\)/)
  assert.match(source, /\.mel-mem-hero\.is-merged\s*\{/)
  assert.match(source, /\.mel-mem-sub-part\.has-divider\s*\{[^}]*border-top:\s*1px solid var\(--cv-line\)/)
  assert.match(source, /if \(!mem\)\s*\{\s*if \(coverHeader\)\s*\{\s*return h\('section', \{ className: 'mel-mem-hero is-merged' \}, coverHeader\)/)
})
