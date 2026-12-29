// Semi-open "Letter from AI": a candid, human-paced letter from a partner grounded in real records.
// Two-stage design:
//   Stage 1 (`aiLetterPrompt`): writes the letter freely with zero mention of gifts or mini-games.
//   Stage 2 (`aiLetterExtrasPrompt`): reads the finished letter + mood/intention to draw 3-4 tiny SVG gifts
//     and (in the deterministic 25% bucket) optionally craft 1 sandboxed micro-game for the desk corner.
import { normalizeModelIdentity, validateCustomSvgQuality } from './free-review.mjs'
import { isNoiseExcerpt } from './memory-space.js'

const LANG_NAME = {
  zh: '简体中文', en: 'English', ja: '日本語', ko: '한국어',
  es: 'Español', fr: 'Français', de: 'Deutsch', ru: 'Русский', pt: 'Português',
}
const AI_TERM = {
  zh: 'AI', en: 'AI', ja: 'AI', ko: 'AI',
  es: 'IA', fr: 'IA', de: 'KI', ru: 'ИИ', pt: 'IA',
}

const str = value => typeof value === 'string' ? value.trim() : ''
const arr = value => Array.isArray(value) ? value : []
const stripCite = value => str(value).replace(/\[E\d{2,}\]|\bE\d{2,}\b/gi, '').replaceAll('**', '').trim()
const cleanPlain = (value, max = 3000) => [...stripCite(value)].slice(0, max).join('').trim()
const comparable = text => String(text || '').replace(/\s+/g, ' ').replace(/(?:…+|\.{3})$/, '').trim()
const looseComparable = text => comparable(text).toLowerCase().replace(/[\s，。、；：！？,.;:!?'""「」『』（）()\[\]-]/g, '')

function hintMatchesQuote(quote, hint) {
  const cq = comparable(quote)
  const ch = comparable(String(hint || '').replace(/^[「『“]|[」』”]$/g, ''))
  if (!cq || !ch) return false
  const lh = looseComparable(ch)
  const len = [...lh].length
  return len >= 2 && len <= 12 && looseComparable(cq).includes(lh)
}

/**
 * Avalanche-mixed 32-bit FNV-1a + Murmur3 fmix32 hash for stable, well-distributed per-review choices.
 */
export function avalancheHash(seed) {
  const input = String(seed ?? '')
  let h = 0x811c9dc5
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  h ^= input.length
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return h >>> 0
}

/**
 * Deterministic per-review desk game assignment:
 *   - 75%: built-in pool ('ttt' | 'plane')
 *   - 25%: AI-crafted micro-game (falls back silently to `builtin` if generation or validation fails)
 */
export function pickDeskGameAssignment(seed) {
  const key = String(seed ?? '').trim() || 'melete-default'
  const bucket = avalancheHash(`${key}|desk-source`) % 100
  const builtin = (avalancheHash(`${key}|desk-builtin`) & 1) === 0 ? 'ttt' : 'plane'
  const source = bucket < 75 ? 'builtin' : 'ai'
  return {
    source,
    builtin,
    bucket,
  }
}

function summarizeRhythm(reviewOrStats, explicitRhythm) {
  const stats = explicitRhythm && typeof explicitRhythm === 'object'
    ? explicitRhythm
    : (reviewOrStats?.meta?.stats || null)
  const share = stats?.shareStats && typeof stats.shareStats === 'object' ? stats.shareStats : stats
  const detail = stats?.rhythmDetail || reviewOrStats?.meta?.rhythmDetail || null
  const lines = []
  const activeDays = Number(share?.activeDays)
  const daysSpan = Number(share?.daysSpan)
  const longestStreak = Number(share?.longestStreak)
  const sessions = Number(share?.withUserInput || share?.sessions)
  const msgs = Number(share?.userMessages)
  if (Number.isFinite(activeDays) && activeDays > 0) {
    lines.push(`活跃天数：${activeDays}${Number.isFinite(daysSpan) && daysSpan >= activeDays ? ` / 共跨 ${daysSpan} 天` : ''}`)
  }
  if (Number.isFinite(longestStreak) && longestStreak > 1) {
    lines.push(`最长连续出现：${longestStreak} 天`)
  }
  if (Number.isFinite(sessions) && sessions > 0) {
    lines.push(`真实对话：${sessions} 段${Number.isFinite(msgs) && msgs > 0 ? `（约 ${msgs} 句发言）` : ''}`)
  }
  if (str(detail?.peak_window)) {
    lines.push(`最常打开电脑的时段：${str(detail.peak_window)}`)
  }
  const anchor = detail?.anchor_moment
  if (anchor && typeof anchor === 'object' && str(anchor.time)) {
    const turns = Number(anchor.turns)
    lines.push(`一个有代表性的深聊时刻：${str(anchor.time)}${Number.isFinite(turns) && turns > 0 ? `（约 ${turns} 轮往返）` : ''}`)
  }
  const monthly = Array.isArray(detail?.monthly_intensity) && detail.monthly_intensity.length === 12
    ? detail.monthly_intensity.map(n => Number(n) || 0)
    : null
  if (monthly && monthly.some(v => v > 0)) {
    const activeMonths = monthly.map((v, i) => ({ m: i + 1, v })).filter(x => x.v > 0)
    const peak = [...activeMonths].sort((a, b) => b.v - a.v)[0]
    const quiet = activeMonths.filter(x => x.v <= Math.max(1, Math.floor(peak.v * 0.25))).map(x => `${x.m}月`)
    lines.push(`月份起伏：最密在 ${peak.m} 月${quiet.length && quiet.length <= 6 ? `；较安静的是 ${quiet.join('、')}` : ''}`)
  }
  return lines
}

/**
 * Assemble human-centered collaboration context for the AI letter and index citable quotes as [E01], [E02]...
 * Avoids dumping full audit tables (judgment / counterHypothesis / exhaustive bodies); instead leads with
 * brief summary + cross-time rhythm + curated anchors so the model sees a person first.
 * scope='full' (default) reads public layers + self/portraitTraits.
 * scope='public' strictly limits input to H/A/S only.
 */
export function buildAiLetterInput(reviewOrCards, { scope = 'full', maxChars = 10000, rhythmStats = null } = {}) {
  const mode = scope === 'public' ? 'public' : 'full'
  const byId = new Map()
  const byRef = new Map()
  const lines = []
  let seq = 0
  let totalChars = 0

  const pushLine = line => {
    const next = String(line || '')
    if (totalChars + next.length > maxChars && seq > 0) return false
    lines.push(next)
    totalChars += next.length + 1
    return true
  }

  const addQuote = (rawQuote, rawWhere) => {
    const quote = comparable(str(rawQuote))
    const where = str(rawWhere)
    if (!quote) return true
    const id = 'E' + String(++seq).padStart(2, '0')
    const record = { id, key: where || id, quote: quote.slice(0, 220), where: where || '' }
    if (!pushLine(`[${id}] 「${record.quote}」${where ? ` · ${where}` : ''}`)) {
      seq -= 1
      return false
    }
    byId.set(id, record)
    const list = byRef.get(record.key) || []
    list.push(record)
    byRef.set(record.key, list)
    return true
  }

  const pickAnchors = (cards, limit) => {
    const list = arr(cards).filter(c => c && typeof c === 'object')
    if (list.length <= limit) return list
    const withEv = list.filter(c => arr(c.evidence).some(e => str(e?.quote)))
    const pool = withEv.length >= Math.min(2, limit) ? withEv : list
    const chosen = []
    const step = pool.length / limit
    for (let i = 0; i < limit; i += 1) {
      const idx = Math.min(pool.length - 1, Math.floor(i * step))
      const item = pool[idx]
      if (item && !chosen.includes(item)) chosen.push(item)
    }
    for (const item of pool) {
      if (chosen.length >= limit) break
      if (!chosen.includes(item)) chosen.push(item)
    }
    return chosen.slice(0, limit)
  }

  const addAnchor = (domain, dim, title, eventTitle, body, shareDate, shareMoment, evidence) => {
    const headParts = [domain, dim].filter(Boolean).join(' · ')
    const label = stripCite(eventTitle || title).slice(0, 64)
    if (!pushLine(`- [${headParts}] ${label}${shareDate ? `（${stripCite(shareDate).slice(0, 24)}）` : ''}`)) return
    const brief = stripCite(shareMoment || body).replace(/\s+/g, ' ').slice(0, 110)
    if (brief && brief !== label) pushLine(`  ${brief}`)
    for (const ev of arr(evidence).slice(0, 2)) {
      if (!addQuote(ev?.quote, ev?.where)) break
    }
  }

  const pushCardList = (domain, cards, limit) => {
    const filtered = arr(cards).filter(card => {
      if (!card || typeof card !== 'object') return false
      const dim = str(card.dimension)
      const isPrivate = /^I[1-6]/i.test(dim) || /^(?:self|inner)$/i.test(str(card.domain))
      return !(mode === 'public' && isPrivate)
    })
    for (const card of pickAnchors(filtered, limit)) {
      addAnchor(
        domain, str(card.dimension), str(card.title), str(card.eventTitle),
        str(card.body), str(card.shareDate), str(card.shareMoment), card.evidence,
      )
    }
  }

  if (Array.isArray(reviewOrCards)) {
    const rhythmLines = summarizeRhythm(null, rhythmStats)
    if (rhythmLines.length) pushLine(`### 跨时段与作息节律\n${rhythmLines.map(x => `- ${x}`).join('\n')}\n`)
    const filtered = reviewOrCards.filter(item => {
      if (!item) return false
      const dom = item.domain || String(item.dimension || '').slice(0, 1).toUpperCase() || 'H'
      return !(mode === 'public' && dom === 'I')
    })
    for (const item of pickAnchors(filtered, 10)) {
      const dom = item.domain || String(item.dimension || '').slice(0, 1).toUpperCase() || 'H'
      addAnchor(
        dom, item.dimension, item.title, item.event || item.eventTitle,
        item.body, item.date || item.shareDate, item.moment || item.shareMoment,
        item.evidence || arr(item.quotes).map(q => ({ quote: q, where: item.date || '' })),
      )
    }
  } else if (reviewOrCards && typeof reviewOrCards === 'object') {
    const rhythmLines = summarizeRhythm(reviewOrCards, rhythmStats)
    if (rhythmLines.length) pushLine(`### 跨时段与作息节律\n${rhythmLines.map(x => `- ${x}`).join('\n')}\n`)
    if (str(reviewOrCards.prelude)) pushLine(`### 这段时间的轮廓\n${stripCite(reviewOrCards.prelude).slice(0, 260)}\n`)
    if (str(reviewOrCards.meta?.intention)) pushLine(`### 用户当时写下的意图\n${stripCite(reviewOrCards.meta.intention).slice(0, 220)}\n`)

    const hCount = arr(reviewOrCards.mirrors).length
    const aCount = arr(reviewOrCards.ai_side?.mirrors).length
    const sCount = arr(reviewOrCards.society).length
    const iCount = mode === 'full' ? arr(reviewOrCards.self).length : 0
    if (hCount || aCount || sCount || iCount) {
      const parts = [
        hCount ? `协作习惯 ${hCount} 处` : '',
        aCount ? `AI 交互 ${aCount} 处` : '',
        sCount ? `对外表达 ${sCount} 处` : '',
        iCount ? `自我观察 ${iCount} 处` : '',
      ].filter(Boolean)
      pushLine(`### 记录密度概览\n${parts.join(' · ')}\n`)
    }

    pushLine('### 精选生活与协作锚点')
    pushCardList('H', reviewOrCards.mirrors, 4)
    pushCardList('A', reviewOrCards.ai_side?.mirrors, 3)
    pushCardList('S', reviewOrCards.society, 2)
    if (mode === 'full') {
      pushCardList('I', arr(reviewOrCards.self), 3)
      if (Array.isArray(reviewOrCards.portraitTraits) && reviewOrCards.portraitTraits.length) {
        pushLine('\n### 旁观到的几个侧面')
        for (const tr of reviewOrCards.portraitTraits.slice(0, 5)) {
          if (!tr?.title) continue
          pushLine(`- ${stripCite(tr.title)}：${stripCite(tr.blurb || '').slice(0, 90)}`)
          for (const ev of arr(tr.evidence).slice(0, 1)) addQuote(ev?.quote, ev?.where)
        }
      }
    }
    const qDomains = mode === 'full' ? ['H', 'A', 'S', 'I'] : ['H', 'A', 'S']
    const qs = qDomains.map(d => str(reviewOrCards.chapterQuestions?.[d]) ? `${d}: ${str(reviewOrCards.chapterQuestions[d])}` : '').filter(Boolean)
    if (qs.length) pushLine('\n### 悬而未决的问题\n' + qs.join('\n'))
    if (Array.isArray(reviewOrCards.experiments) && reviewOrCards.experiments.length) {
      pushLine('\n### 曾经想试的小事\n' + reviewOrCards.experiments.slice(0, 2).map(e => `- ${stripCite(e?.try)}`).filter(Boolean).join('\n'))
    }
  }

  return {
    scope: mode,
    text: lines.join('\n').trim(),
    byId,
    byRef,
    count: seq,
  }
}

const LETTER_RECORDED_LINE = /^(?:- |  ↳ )(?:\[([^\]]+)\] 「(.+)」 · (.+)|([^：]+)：(.+?) · (\d{4}-\d{2}-\d{2} · .+))$/
const letterDateOf = where => {
  const m = /\b(20\d{2}-\d{2}-\d{2})\b/.exec(String(where || ''))
  return m ? m[1] : ''
}

/**
 * Assemble a balanced chronological sample straight from the redacted digest so full-scope
 * letters can start in Batch 1 without waiting for H/A/S/I cards or summary.
 */
export function buildAiLetterInputFromDigest(digest, { intention = '', maxChars = 10000, rhythmStats = null } = {}) {
  const rawText = typeof digest === 'string' ? digest : str(digest?.text)
  const byId = new Map()
  const byRef = new Map()
  const lines = []
  let seq = 0
  let totalChars = 0

  const pushLine = line => {
    const next = String(line || '')
    if (totalChars + next.length > maxChars && seq > 0) return false
    lines.push(next)
    totalChars += next.length + 1
    return true
  }

  const events = []
  let order = 0
  for (const rawLine of rawText.split(/\r?\n/)) {
    const m = LETTER_RECORDED_LINE.exec(rawLine)
    if (!m) continue
    const role = str(m[1] || m[4])
    if (role.startsWith('工具事件')) continue
    const quote = comparable(str(m[2] || m[5])).slice(0, 220)
    const where = str(m[3] || m[6])
    if (!quote) continue
    events.push({
      order: order++,
      role,
      isUser: /^用户/.test(role),
      isNoise: isNoiseExcerpt(quote),
      date: letterDateOf(where),
      quote,
      where,
    })
  }
  const realEvents = events.filter(ev => !ev.isNoise)
  const pool = realEvents.length >= 6 ? realEvents : events
  // Group chronologically by month (or single bucket) and allocate proportionally up to 36 anchors.
  const maxEvents = Math.min(pool.length, 36)
  const chosen = []
  if (pool.length <= maxEvents) {
    chosen.push(...pool)
  } else {
    const buckets = new Map()
    for (const ev of pool) {
      const key = ev.date ? ev.date.slice(0, 7) : 'undated'
      if (!buckets.has(key)) buckets.set(key, [])
      buckets.get(key).push(ev)
    }
    const keys = [...buckets.keys()].sort()
    const picked = new Set()
    const quota = Math.max(2, Math.ceil(maxEvents / keys.length))
    for (const key of keys) {
      const list = buckets.get(key)
      const userFirst = list.filter(ev => ev.isUser)
      const src = userFirst.length >= Math.ceil(quota * 0.6) ? [...userFirst, ...list.filter(ev => !ev.isUser)] : list
      const take = Math.min(quota, src.length)
      const step = src.length / take
      for (let i = 0; i < take; i += 1) {
        const ev = src[Math.min(src.length - 1, Math.floor(i * step))]
        if (ev && !picked.has(ev.order)) {
          picked.add(ev.order)
          chosen.push(ev)
        }
      }
    }
    if (chosen.length < maxEvents) {
      const step = pool.length / (maxEvents - chosen.length)
      for (let i = 0; i < pool.length && chosen.length < maxEvents; i += 1) {
        const ev = pool[Math.min(pool.length - 1, Math.floor(i * step))]
        if (ev && !picked.has(ev.order)) {
          picked.add(ev.order)
          chosen.push(ev)
        }
      }
    }
    chosen.sort((a, b) => a.order - b.order)
  }

  const rhythmLines = summarizeRhythm(null, rhythmStats || digest?.stats || null)
  if (rhythmLines.length) pushLine(`### 跨时段与作息节律\n${rhythmLines.map(x => `- ${x}`).join('\n')}\n`)
  if (str(intention)) pushLine(`### 用户当时写下的意图\n${stripCite(intention).slice(0, 220)}\n`)
  if (chosen.length) pushLine('### 跨时段精选原话片段')
  for (const ev of chosen.slice(0, maxEvents)) {
    const id = 'E' + String(++seq).padStart(2, '0')
    const record = { id, key: ev.where || id, quote: ev.quote, where: ev.where }
    if (!pushLine(`[${id}] ${ev.isUser ? '你' : 'AI'}：「${record.quote}」${ev.where ? ` · ${ev.where}` : ''}`)) {
      seq -= 1
      break
    }
    byId.set(id, record)
    const list = byRef.get(record.key) || []
    list.push(record)
    byRef.set(record.key, list)
  }

  return {
    scope: 'full',
    text: lines.join('\n').trim(),
    byId,
    byRef,
    count: seq,
  }
}

/**
 * Stage 1 prompt: writes a personal letter ONLY. Intentionally contains zero mention of gifts or games.
 */
export function aiLetterPrompt({ publicText, contextText, scope = 'full', lang = 'zh', writerRole = 'unknown', rangeLabel = '', countHint = '' }) {
  const code = String(lang || 'zh').slice(0, 2).toLowerCase()
  const langName = LANG_NAME[code] || LANG_NAME.en
  const aiTerm = AI_TERM[code] || 'AI'
  const material = contextText || publicText || '（暂无可引用的摘录）'
  const roleHint = writerRole === 'reviewer-only'
    ? '身份说明：那些对话是你读到的旧记录，当时的回答并不是你亲口说的。写到时顺口区分开就行，语气像翻完朋友笔记后开口的人，自然诚实即可，不用念免责声明。'
    : writerRole === 'collaborator'
      ? '身份说明：你参与过这段时间里的协作，可以自然用并肩做事过的搭档口吻落笔。'
      : '身份说明：旧记录里的参与者信息不太全，就着眼前看到的写就好。'
  const scopeNote = scope === 'public'
    ? '材料范围：这次只用公开协作记录（H / A / S）。'
    : '材料范围：下方是这段时间里的完整真实记录（节律轮廓、精选锚点、协作与自述观察），按真正触动你的取舍即可。'

  return {
    system: [
      `请你以「直白搭档」的身份，用 ${langName} 给眼前这位用户写一封信（AI 给用户的信 / Letter from AI）。`,
      '先记住一件事：这是一封写给人的信，不是项目验收报告，也不是复盘审计清单。先看见时间里的那个人——ta 的作息起伏、停顿、执念和反差——再决定说什么。',
      '不要把材料逐条点名：只挑两三个真正触动你的切面慢慢写，写透比写全更重要。不必面面俱到，不必凑正反平衡，也不要给对方派整改作业或改进清单。',
      '主题、结构、情绪、节奏、长短和收尾方式都由你自由发挥。如果没什么非问不可的问题或补充的话，closingQuestion 和 ps 完全可以留空。',
      '【事实边界与呈现】',
      `1. 第一人称「我」直接对「你」说话；提到记录里的其他模型或泛指时用「${aiTerm}」。`,
      '2. 忠于真实记录：引用、事件、数字和未见下文处如实写，不编造没发生过的事。鲜明的概括、判断或标签可以自然使用，并带上让你产生这一看法的具体依据；若涉及情绪或健康猜测，标明是猜测并写明「AI 的判断并不准确，请以医生的诊断为准」。',
      '3. 若信里引用或指向某条具体记录，可在 highlights 里附上 {"phrase":"信中出现的短句","id":"E01","hint":"对应原话里2到10字的连续锚词","alt":"另一种说得通的读法（可选）"}。短编号 [E##] 不要写进信件正文。',
      '4. 模型落款 colophon 由宿主自动记录，不用自己填。',
      roleHint,
      scopeNote,
      '【容器（全部可选，随你组合）】',
      '可只填 body 纯正文，或自由混排 blocks（kind：p 段落 / h 小标题 / quote 引文含可选 note / aside 旁白 / divider 分隔 / list 短条目）；title、dateLine、toneTag、salutation、signoff、ps、closingQuestion、highlights 均可按需填写或留空。',
      '只返回合法 JSON：{"title":"","dateLine":"","toneTag":"","salutation":"","blocks":[{"kind":"p","text":""}],"body":"","signoff":"","ps":"","closingQuestion":"","highlights":[{"phrase":"","id":"","hint":"","alt":""}]}',
    ].join('\n\n'),
    user: [
      rangeLabel ? `本期时间范围：${rangeLabel}` : '',
      countHint ? `参考背景：${countHint}` : '',
      '【关于这段时间的记录】',
      material,
    ].filter(Boolean).join('\n\n'),
  }
}

/**
 * Stage 2 prompt: lightweight post-pass after the letter is written.
 * Generates 3-4 bespoke minimal line-art SVG gifts tied to sentences in the letter,
 * and (only when `includeGame === true`) optionally crafts 1 tiny sandboxed HTML/JS desk micro-game.
 */
export function aiLetterExtrasPrompt({ letterText, moodHint = '', intention = '', includeGame = false, lang = 'zh' }) {
  const code = String(lang || 'zh').slice(0, 2).toLowerCase()
  const langName = LANG_NAME[code] || LANG_NAME.en
  const gameSpec = includeGame
    ? [
      '同时，请顺手为信笺右栏「隔屏同桌」小窗**自创 1 个安静、轻量的可交互微游戏（deskGame）**，气质与这封信呼应（例如：可以点击/拖动/蓄力/收集/拨动的小机关，而非复杂规则游戏）。',
      '- 输出单个自包含 HTML 片段：`{"title":"2-8字名字","hint":"一句操作提示","html":"<!doctype html>..."}`。',
      '- 仅用内联 CSS + 原生 JS / Canvas / SVG；画布约 220×140 像素、深浅色自适应（使用透明背景和 `currentColor` 或柔和中性色，配合 `@media (prefers-color-scheme: dark)`）。',
      '- 严格离线：禁止任何外链、图片 URL、fetch/XHR/WebSocket、存储、cookie、`window.top`/`parent`、`eval`/`Function`。体积控制精简。',
    ].join('\n')
    : ''

  return {
    system: [
      `你刚读完一封写给用户的信，现在用 ${langName} 为信纸右侧空白处准备 **3 到 4 件只属于这封信的小礼物（gifts）**。`,
      '不要使用千篇一律的现成图标套路：每件礼物都应是你读完这封信后，想顺手放在对方桌边的具体小物，由你自己一笔一画用极简线条 SVG 画出来。',
      '【每件礼物字段】',
      '- name：短名字（2–10 字）',
      '- why：为什么挑这一件（1–2 句，真诚不煽情，不超过 80 字）',
      '- quotePhrase：信里真正出现过的一句短话（逐字复制，用于点亮对应句子）',
      '- svg：极简线条 SVG（`viewBox="0 0 80 80"`，只用 `path/circle/ellipse/rect/line/polyline/polygon/g`，颜色只用 `currentColor` 或 `none`，线条 1.5–2.2px、`stroke-linecap="round"`，至少 2 个几何图元；**严禁 `<text>`、`<script>`、`<foreignObject>`、`<style>`、事件属性、外链和 `data:`**）。',
      gameSpec,
      includeGame
        ? '只返回合法 JSON：{"gifts":[{"name":"","why":"","quotePhrase":"","svg":"<svg viewBox=\\"0 0 80 80\\">...</svg>"}],"deskGame":{"title":"","hint":"","html":""}}'
        : '只返回合法 JSON：{"gifts":[{"name":"","why":"","quotePhrase":"","svg":"<svg viewBox=\\"0 0 80 80\\">...</svg>"}]}',
    ].filter(Boolean).join('\n\n'),
    user: [
      intention ? `用户当初写的意图：${stripCite(intention).slice(0, 200)}` : '',
      moodHint ? `情绪与状态线索：${stripCite(moodHint).slice(0, 260)}` : '',
      '【成品信件】',
      String(letterText || '').slice(0, 6000),
    ].filter(Boolean).join('\n\n'),
  }
}

/**
 * Strict sanitizer for AI-drawn gift SVGs.
 * Reuses validateCustomSvgQuality with compact canvas size, forbids text nodes, and normalizes pure black/white.
 * Returns '' on failure — never substitutes a preset icon.
 */
export function sanitizeGiftSvg(rawSvg) {
  const input = str(rawSvg)
  if (!input || input.length > 4500) return ''
  const checked = validateCustomSvgQuality(input, {
    minWidth: 32,
    minHeight: 32,
    maxLen: 4500,
    allowText: false,
    minShapes: 2,
  })
  if (!checked.ok || !checked.svg) return ''
  // Normalize near-pure monochrome hex/names so dark and light themes remain crisp.
  return checked.svg.replace(
    /\b(fill|stroke)="(?:#(?:0{3}|0{6}|111|111111|222|222222|f{3}|f{6}|eee|eeeeee)|black|white)"/gi,
    '$1="currentColor"',
  )
}

function resolveQuoteAnchor(rawPhrase, bodyBlob) {
  const phrase = cleanPlain(rawPhrase, 120)
  if (!phrase || phrase.length < 2 || !bodyBlob) return ''
  if (bodyBlob.includes(phrase)) return phrase
  const trimmed = phrase.replace(/^[「『“"'‘]+|[」』”"'’。！？,.!?]+$/g, '').trim()
  if (trimmed.length >= 2 && bodyBlob.includes(trimmed)) return trimmed
  return ''
}

export function normalizeLetterGifts(rawGifts, letterText = '') {
  const out = []
  const seen = new Set()
  const blob = String(letterText || '')
  for (const item of arr(rawGifts)) {
    if (!item || typeof item !== 'object') continue
    const name = cleanPlain(item.name, 24)
    const why = cleanPlain(item.why, 140)
    const svg = sanitizeGiftSvg(item.svg)
    if (!name || !why || !svg) continue
    const key = name.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    const quotePhrase = resolveQuoteAnchor(item.quotePhrase || item.phrase, blob)
    out.push({
      name,
      why,
      ...(quotePhrase ? { quotePhrase } : {}),
      svg,
    })
    if (out.length >= 4) break
  }
  return out
}

const UNSAFE_GAME_PATTERNS = [
  /https?:\/\//i,
  /(?<![:\w])\/\/[a-z0-9.-]+\.[a-z]{2,}/i,
  /<(?:iframe|frame|object|embed|link|base|form|meta)\b/i,
  /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts|ActiveXObject)\b/i,
  /\b(?:window\.top|window\.parent|parent\.window|top\.window|frameElement|document\.cookie|localStorage|sessionStorage|indexedDB)\b/i,
  /\b(?:eval|Function)\s*\(/i,
  /\bimport\s*\(/i,
  /\bsrc\s*=\s*["']\s*(?:https?:|\/\/)/i,
]

export const DESK_GAME_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'"

export function sanitizeDeskGame(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const title = cleanPlain(raw.title, 24)
  const hint = cleanPlain(raw.hint, 80)
  const html = typeof raw.html === 'string' ? raw.html.trim() : ''
  if (!title || !html || html.length > 12000) return null
  if (!/<(?:script|canvas|svg|button|div)\b/i.test(html)) return null
  if (UNSAFE_GAME_PATTERNS.some(re => re.test(html))) return null
  return {
    title,
    ...(hint ? { hint } : {}),
    html,
  }
}

export function wrapDeskGameHtml(html) {
  const safeBody = String(html || '').trim()
  const cspMeta = `<meta http-equiv="Content-Security-Policy" content="${DESK_GAME_CSP}">`
  const baseStyle = '<style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent;font-family:system-ui,-apple-system,sans-serif;color:#2b2723;}@media(prefers-color-scheme:dark){html,body{color:#ece6dc;}}</style>'
  if (/<!doctype|<html\b/i.test(safeBody)) {
    if (/<head\b[^>]*>/i.test(safeBody)) {
      return safeBody.replace(/<head\b[^>]*>/i, m => `${m}${cspMeta}${baseStyle}`)
    }
    return safeBody.replace(/<html\b[^>]*>/i, m => `${m}<head>${cspMeta}${baseStyle}</head>`)
  }
  return `<!doctype html><html><head><meta charset="utf-8">${cspMeta}${baseStyle}</head><body>${safeBody}</body></html>`
}

const BLOCK_KINDS = new Set(['p', 'h', 'quote', 'aside', 'divider', 'list'])

function sanitizeBlocks(rawBlocks, rawBody, plainFn) {
  const out = []
  for (const item of arr(rawBlocks)) {
    if (!item || typeof item !== 'object') continue
    const kind = str(item.kind).toLowerCase()
    if (!BLOCK_KINDS.has(kind)) continue
    if (kind === 'divider') {
      if (out.length && out[out.length - 1].kind !== 'divider') out.push({ kind: 'divider' })
      continue
    }
    if (kind === 'list') {
      const items = arr(item.items).map(x => plainFn(typeof x === 'string' ? x : '', 360)).filter(Boolean).slice(0, 16)
      if (items.length) out.push({ kind: 'list', items })
      continue
    }
    const text = plainFn(item.text, kind === 'h' ? 120 : 3000)
    if (!text) continue
    if (kind === 'quote') {
      const note = plainFn(item.note, 480)
      out.push({ kind: 'quote', text, ...(note ? { note } : {}) })
    } else {
      out.push({ kind, text })
    }
  }
  if (!out.length && str(rawBody)) {
    for (const para of str(rawBody).replace(/\r\n?/g, '\n').split(/\n{2,}/)) {
      const text = plainFn(para, 3000)
      if (text) out.push({ kind: 'p', text })
    }
  }
  return out.slice(0, 40)
}

function letterFullText(blocks, ps, closingQuestion) {
  const parts = []
  for (const b of blocks) {
    if (b.kind === 'list') parts.push(b.items.join('\n'))
    else if (b.text) parts.push(b.text + (b.note ? '\n' + b.note : ''))
  }
  if (ps) parts.push(ps)
  if (closingQuestion) parts.push(closingQuestion)
  return parts.join('\n')
}

export function normalizeAiLetter(raw, { byId = new Map(), byRef = new Map(), plain = null, colophon = null, scope = 'full' } = {}) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const cleanFn = typeof plain === 'function' ? (v, max) => [...stripCite(plain(v))].slice(0, max).join('').trim() : cleanPlain
  const blocks = sanitizeBlocks(raw.blocks, raw.body, cleanFn)
  if (!blocks.length) return null
  const title = cleanFn(raw.title, 80)
  const dateLine = cleanFn(raw.dateLine, 100)
  const toneTag = cleanFn(raw.toneTag, 28)
  const salutation = cleanFn(raw.salutation, 80)
  const signoff = cleanFn(raw.signoff, 100)
  const ps = cleanFn(raw.ps, 600)
  const closingQuestion = cleanFn(raw.closingQuestion, 320)
  const bodyBlob = letterFullText(blocks, ps, closingQuestion)

  const seenPhrases = new Set()
  const highlights = []
  for (const entry of arr(raw.highlights)) {
    if (!entry || typeof entry !== 'object') continue
    const phrase = cleanFn(entry.phrase, 120)
    if (!phrase || phrase.length < 2 || seenPhrases.has(phrase) || !bodyBlob.includes(phrase)) continue
    let matched = null
    const rawId = str(entry.id).replace(/^\[|\]$/g, '').toUpperCase()
    if (rawId) {
      const rec = byId.get(rawId)
      if (rec && hintMatchesQuote(rec.quote, entry.hint || entry.quote)) matched = rec
    } else if (str(entry.quote)) {
      const q = comparable(str(entry.quote))
      for (const records of byRef.values()) {
        const hit = records.find(r => comparable(r.quote).includes(q))
        if (hit) { matched = hit; break }
      }
    }
    if (!matched) continue
    seenPhrases.add(phrase)
    const alt = cleanFn(entry.alt, 280)
    highlights.push({
      phrase,
      quote: matched.quote,
      where: matched.where,
      ...(alt ? { alt } : {}),
    })
    if (highlights.length >= 16) break
  }

  const gifts = normalizeLetterGifts(raw.gifts, bodyBlob)
  const deskGame = sanitizeDeskGame(raw.deskGame)
  const verifiedColophon = colophon ? normalizeModelIdentity(colophon) : null
  const normalizedScope = scope === 'public' ? 'public' : 'full'
  return {
    version: 2,
    scope: normalizedScope,
    ...(title ? { title } : {}),
    ...(dateLine ? { dateLine } : {}),
    ...(toneTag ? { toneTag } : {}),
    ...(salutation ? { salutation } : {}),
    blocks,
    ...(signoff ? { signoff } : {}),
    ...(ps ? { ps } : {}),
    ...(closingQuestion ? { closingQuestion } : {}),
    ...(highlights.length ? { highlights } : {}),
    ...(gifts.length ? { gifts } : {}),
    ...(deskGame ? { deskGame } : {}),
    ...(verifiedColophon ? { colophon: verifiedColophon } : {}),
  }
}

export function aiLetterPlainText(letter) {
  if (!letter || typeof letter !== 'object') return ''
  const out = []
  if (letter.title) out.push(`# ${letter.title}`)
  if (letter.dateLine) out.push(letter.dateLine)
  if (letter.salutation) out.push('', letter.salutation)
  for (const b of arr(letter.blocks)) {
    if (b.kind === 'h') out.push('', `## ${b.text}`)
    else if (b.kind === 'p') out.push('', b.text)
    else if (b.kind === 'quote') {
      out.push('', `> ${b.text}`)
      if (b.note) out.push(`> — ${b.note}`)
    } else if (b.kind === 'aside') out.push('', `[${b.text}]`)
    else if (b.kind === 'divider') out.push('', '---')
    else if (b.kind === 'list') out.push('', ...b.items.map(i => `- ${i}`))
  }
  if (letter.closingQuestion) out.push('', `? ${letter.closingQuestion}`)
  if (letter.signoff) out.push('', `— ${letter.signoff}`)
  if (letter.ps) out.push('', `P.S. ${letter.ps}`)
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}
