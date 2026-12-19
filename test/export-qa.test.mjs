import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8')
const client = read('dist/client.js')
const extract = (start, end) => client.slice(client.indexOf(start), client.indexOf(end, client.indexOf(start)))

test('settings show the current release in nine languages with English-only fallback', () => {
  const parse = runInNewContext('(' + extract('function parseChangelogMarkdown', 'const changelogLabels').trim() + ')')
  for (const lang of ['zh', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'ru', 'pt']) {
    const entries = parse(read('changelog/' + lang + '.md'))
    const version = JSON.parse(read('package.json')).version
    assert.ok(entries[0].title.startsWith(version) || entries[0].title === '[Unreleased]', lang)
    assert.ok(entries[0].items.length, lang)
    if (lang === 'en') assert.doesNotMatch(JSON.stringify(entries), /[\u4e00-\u9fff]/)
  }
})

test('save all respects both canvas height and request size, preserving order and hidden pages', async () => {
  const action = extract('const saveAllImages =', 'const saveCurrentImage =')
  const saved = []
  const pages = [5000, 5000, 5000, 7000, 5000].map((height, id) => ({ id, height, width: 1080 }))
  const noop = () => {}
  await runInNewContext(action + '\nsaveAllImages()', {
    busy: false, pageSpecs: pages, hiddenBlocks: new Set(['page:4']), pageRefs: { current: pages },
    setBusy: noop, stampNow: noop, setProgressText: noop, D: { saving: noop }, isZh: false,
    renderCardToCanvas: async el => el, theme: 'dark', review: {}, lang: 'en', toolName: 'Melete',
    document: { createElement() {
      const drawn = []
      return {
        getContext: () => ({ fillRect: noop, drawImage: page => drawn.push(page.id) }),
        toDataURL() {
          assert.ok(this.height <= 16000)
          return 'data:image/png;base64,' + (drawn.length > 2 ? 'X'.repeat(10000001) : drawn.join(''))
        },
      }
    } },
    buildShareFilename: ({ index }) => index, savedText: () => 'ok', showToast: text => assert.equal(text, 'ok'),
    api: async (path, row) => saved.push([row.filename, row.data.split(',')[1]]),
  })
  assert.deepEqual(saved, [[1, '01'], [2, '2'], [3, '3']])
})
