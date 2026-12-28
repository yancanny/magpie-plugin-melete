// Step 01 "Memory Space" (Mneme Pro / Editorial Bento): per-issue memory chronicle snapshot.
// Combines a truthful local deterministic skeleton with an optional AI-curated layer
// grounded in [E##] verified excerpts. Fixes chronological front-truncation via proportional
// time-bucket sampling and downweights automated probe / smoke-test sessions.

const str = value => typeof value === 'string' ? value.trim() : ''
const arr = value => Array.isArray(value) ? value : []
const stripCite = value => str(value).replace(/\[E\d{2,}\]|\bE\d{2,}\b/gi, '').replaceAll('**', '').trim()
const cleanText = (value, max = 260, plainFn = null) => {
  const base = typeof plainFn === 'function' ? plainFn(value) : stripCite(value)
  return [...stripCite(base)].slice(0, max).join('').trim()
}
const comparable = text => String(text || '').replace(/\s+/g, ' ').replace(/(?:…+|\.{3})$/, '').trim()
const looseComparable = text => comparable(text).toLowerCase().replace(/[\s，。、；：！？,.;:!?'""「」『』（）()\[\]-]/g, '')

const LANG_NAME = {
  zh: '简体中文', en: 'English', ja: '日本語', ko: '한국어',
  es: 'Español', fr: 'Français', de: 'Deutsch', ru: 'Русский', pt: 'Português',
}
const STATUS_SET = new Set(['done', 'active', 'paused', 'pivoted'])
const BEAT_KIND_SET = new Set(['start', 'turn', 'pause', 'land'])
const SCRAP_KIND_SET = new Set(['quest', 'mood', 'spark', 'detour'])
const GROUP_SET = new Set(['main', 'life'])
const CAT_SET = new Set(['build', 'write', 'life', 'setup'])
const SAFE_KEY = /^[a-z0-9_:-]{1,48}$/i
const NOISE_QUOTE_RE = /(?:model-selection probe passed|isolated workdir passed|\bprobe passed\b|\bsmoke[- ]?test\b|\bhealth[- ]?check\b|\bcanary[- ]?test\b|\bmock\s*dns\b|198\.18\.\d|\bR\d{1,2}\s*(?:修订验证|验证第一轮|两轮都守着)|\bH\d+\s+isolated\b|\bJ\d+\s+首次交付|首次交付正常|本轮.*验证第一轮)/i
const NOISE_SHORT_ONLY_RE = /^(?:ok|okay|ping|pong|test|pass|passed|hello|hi|好的|测试|收到|通过|正常)[.!。！]?$/i

export function isNoiseExcerpt(text) {
  const t = comparable(text)
  if (!t) return false
  if (NOISE_QUOTE_RE.test(t)) return true
  if (t.length <= 16 && NOISE_SHORT_ONLY_RE.test(t)) return true
  return false
}

function hintMatchesQuote(quote, hint) {
  const cq = comparable(quote)
  const ch = comparable(String(hint || '').replace(/^[「『“]|[」』”]$/g, ''))
  if (!cq || !ch) return false
  const lh = looseComparable(ch)
  const len = [...lh].length
  return len >= 2 && len <= 14 && looseComparable(cq).includes(lh)
}

function collectEvidence(rawEvidence, byId, byRef) {
  const out = []
  const seen = new Set()
  for (const item of arr(rawEvidence)) {
    if (!item || typeof item !== 'object') continue
    let rec = null
    const rawId = str(item.id).replace(/^\[|\]$/g, '').toUpperCase()
    if (rawId && byId.has(rawId)) {
      const hit = byId.get(rawId)
      if (!item.hint || hintMatchesQuote(hit.quote, item.hint) || looseComparable(hit.quote).includes(looseComparable(item.hint))) {
        rec = hit
      }
    } else if (str(item.quote)) {
      const q = comparable(str(item.quote))
      for (const records of byRef.values()) {
        const hit = records.find(r => comparable(r.quote).includes(q) || q.includes(comparable(r.quote)))
        if (hit) { rec = hit; break }
      }
      if (!rec && q.length >= 4 && !byId.size) {
        rec = { quote: q.slice(0, 220), where: str(item.where) }
      }
    }
    if (!rec) continue
    const key = `${rec.where}|${rec.quote.slice(0, 32)}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ quote: rec.quote.slice(0, 240), where: rec.where || '' })
    if (out.length >= 3) break
  }
  return out
}

function projectFromWhere(where) {
  const parts = str(where).split(/\s*·\s*/)
  if (parts.length >= 3 && parts[1] && parts[1].length >= 2 && parts[1].length <= 36) return parts[1].trim()
  return ''
}

function dateFromWhere(where) {
  const m = /\b(\d{4}-\d{2}-\d{2})\b/.exec(str(where))
  return m ? m[1] : ''
}

const RECORDED_LINE = /^(?:- |  ↳ )(?:\[([^\]]+)\] 「(.+)」 · (.+)|([^：]+)：(.+?) · (\d{4}-\d{2}-\d{2} · .+))$/
const UNKNOWN_PROJECT_RE = /^unknown(?:\s+project)?$|^未知|^untitled$/i

function safeProject(where) {
  const proj = projectFromWhere(where)
  return proj && !UNKNOWN_PROJECT_RE.test(proj) ? proj : ''
}

function bucketKeyForDate(date, spanDays) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'undated'
  if (spanDays <= 14) return date
  if (spanDays <= 90) {
    const day = Number(date.slice(8, 10)) || 1
    const chunk = day <= 10 ? '01' : day <= 20 ? '11' : '21'
    return `${date.slice(0, 7)}-${chunk}`
  }
  return date.slice(0, 7)
}

function pickDistributedEvents(list, cap) {
  if (list.length <= cap) return list
  if (cap <= 1) return [list[list.length - 1]]
  const picked = []
  const used = new Set()
  for (let i = 0; i < cap; i++) {
    const idx = Math.round((i * (list.length - 1)) / (cap - 1))
    if (!used.has(idx)) { used.add(idx); picked.push(list[idx]) }
  }
  return picked
}

/**
 * Assemble a balanced chronological event stream from the raw digest (`digest.text`).
 * - Downweights automated probe / smoke-test receipts when real events exist.
 * - Uses proportional time-bucket allocation so late peak months (e.g. Nov–Dec) are NEVER
 *   truncated away by early sessions filling `maxChars`.
 */
export function buildMemoryInputFromDigest(digest, { intention = '', maxChars = 12000 } = {}) {
  const rawText = typeof digest === 'string' ? digest : str(digest?.text)
  const byId = new Map()
  const byRef = new Map()
  const projects = new Set()
  const events = []

  for (const p of arr(digest?.stats?.shareStats?.projects)) {
    const name = str(p)
    if (name && !UNKNOWN_PROJECT_RE.test(name)) projects.add(name)
  }

  let seq = 0
  let currentHeading = ''
  for (const rawLine of rawText.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    if (/^#{1,3}\s+/.test(line)) {
      currentHeading = stripCite(line.replace(/^#{1,3}\s+/, '')).slice(0, 80)
      continue
    }
    const m = RECORDED_LINE.exec(rawLine)
    if (!m) continue
    const role = str(m[1] || m[4])
    const rawQuote = m[2] || m[5]
    const rawWhere = m[3] || m[6]
    if (role.startsWith('工具事件')) continue
    const quote = comparable(str(rawQuote)).slice(0, 220)
    const where = str(rawWhere)
    if (!quote) continue
    const proj = safeProject(where)
    if (proj) projects.add(proj)
    const date = dateFromWhere(where)
    const isUser = /^用户/.test(role)
    const isNoise = isNoiseExcerpt(quote)
    events.push({
      order: seq++,
      date,
      sortKey: date || '9999-99-99',
      proj,
      heading: currentHeading,
      role: isUser ? '你' : 'AI',
      quote,
      where,
      isNoise,
    })
  }

  events.sort((a, b) => a.sortKey.localeCompare(b.sortKey) || a.order - b.order)

  // Downweight / filter obvious automated probe receipts when real events exist.
  const nonNoise = events.filter(ev => !ev.isNoise)
  const pool = (nonNoise.length >= 6 || (nonNoise.length > 0 && nonNoise.length >= events.length * 0.25))
    ? nonNoise
    : events

  // Determine spanned days for smart bucketing
  const dated = pool.map(e => e.date).filter(Boolean).sort()
  let spanDays = Number(digest?.stats?.shareStats?.daysSpan || 0)
  if (!(spanDays > 0) && dated.length >= 2) {
    const t0 = Date.parse(dated[0] + 'T00:00:00Z')
    const t1 = Date.parse(dated[dated.length - 1] + 'T00:00:00Z')
    if (Number.isFinite(t0) && Number.isFinite(t1) && t1 >= t0) {
      spanDays = Math.round((t1 - t0) / 86400_000) + 1
    }
  }
  if (!(spanDays > 0)) spanDays = 30

  const headerLines = []
  let headerChars = 0
  if (str(intention)) {
    const line = `用户当时写下的意图：${stripCite(intention).slice(0, 220)}`
    headerLines.push(line)
    headerChars += line.length + 2
  }
  const projStats = arr(digest?.stats?.shareStats?.projectStats)
    .filter(p => p && str(p.name) && !p.isNoise && !UNKNOWN_PROJECT_RE.test(str(p.name)))
    .slice(0, 10)
  if (projStats.length) {
    const line = '全周期项目概览（本机统计，覆盖全部时间段）：' + projStats
      .map(p => `${str(p.name)}(${p.firstDate || '?'}~${p.lastDate || '?'},${p.sessions || 0}段)`)
      .join('；')
    headerLines.push(line)
    headerChars += line.length + 2
  }

  // Bucket allocation so every active period (especially peak & recent months) gets fair coverage.
  const eventBudget = Math.max(800, maxChars - headerChars)
  let selected = pool
  const totalEstChars = pool.reduce((sum, ev) => sum + ev.quote.length + 46, 0)
  if (totalEstChars > eventBudget && pool.length > 0) {
    const buckets = new Map()
    for (const ev of pool) {
      const k = bucketKeyForDate(ev.date, spanDays)
      if (!buckets.has(k)) buckets.set(k, [])
      buckets.get(k).push(ev)
    }
    const entries = [...buckets.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    const avgCharsPerEv = Math.max(70, totalEstChars / pool.length)
    const maxTotalEvents = Math.max(entries.length, Math.floor(eventBudget / avgCharsPerEv))
    // Give each bucket a baseline share + proportional share by activity volume (bias slightly to denser/newer buckets)
    const totalW = entries.reduce((sum, [, list]) => sum + Math.pow(list.length, 0.72), 0) || 1
    const pickedAll = []
    for (const [, list] of entries) {
      const share = Math.pow(list.length, 0.72) / totalW
      const cap = Math.max(1, Math.min(list.length, Math.round(maxTotalEvents * share)))
      pickedAll.push(...pickDistributedEvents(list, cap))
    }
    selected = pickedAll.sort((a, b) => a.sortKey.localeCompare(b.sortKey) || a.order - b.order)
  }

  const lines = [...headerLines]
  if (headerLines.length) lines.push('')
  let totalChars = headerChars
  let idSeq = 0
  const push = line => {
    const next = String(line || '')
    if (totalChars + next.length > maxChars && idSeq > 0) return false
    lines.push(next)
    totalChars += next.length + 1
    return true
  }

  // Final safeguard: if selected still exceeds maxChars due to very long lines, step down evenly.
  const fitList = list => {
    const est = list.reduce((s, e) => s + e.quote.length + 42, 0)
    if (est <= eventBudget) return list
    const target = Math.max(4, Math.floor((list.length * eventBudget) / est))
    return pickDistributedEvents(list, target)
  }
  const finalEvents = fitList(selected)

  let lastDate = ''
  for (const ev of finalEvents) {
    const dateHeader = ev.date || '日期未标'
    if (dateHeader !== lastDate) {
      if (!push(`${lastDate ? '\n' : ''}### ${dateHeader}`)) break
      lastDate = dateHeader
    }
    const id = 'E' + String(++idSeq).padStart(2, '0')
    const rec = { id, key: ev.where || id, quote: ev.quote, where: ev.where }
    const tag = [ev.proj, ev.role].filter(Boolean).join(' · ')
    if (!push(`[${id}] ${tag ? `(${tag}) ` : ''}「${ev.quote}」`)) {
      idSeq -= 1
      break
    }
    byId.set(id, rec)
    const list = byRef.get(rec.key) || []
    list.push(rec)
    byRef.set(rec.key, list)
  }

  return {
    source: 'digest',
    text: lines.join('\n').trim(),
    byId,
    byRef,
    count: idSeq,
    projects: [...projects].slice(0, 16),
    filteredNoiseCount: events.length - pool.length,
    spanDays,
  }
}

/**
 * Assemble citable context from an existing saved review (for on-demand curation).
 */
export function buildMemoryInputFromReview(review, { maxChars = 12000 } = {}) {
  const byId = new Map()
  const byRef = new Map()
  const lines = []
  let seq = 0
  let totalChars = 0
  const projects = new Set()

  const push = line => {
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
    const proj = projectFromWhere(where)
    if (proj) projects.add(proj)
    const id = 'E' + String(++seq).padStart(2, '0')
    const rec = { id, key: where || id, quote: quote.slice(0, 240), where }
    if (!push(`[${id}] 「${rec.quote}」${where ? ` · ${where}` : ''}`)) {
      seq -= 1
      return false
    }
    byId.set(id, rec)
    const list = byRef.get(rec.key) || []
    list.push(rec)
    byRef.set(rec.key, list)
    return true
  }

  for (const p of arr(review?.meta?.projects)) if (str(p)) projects.add(str(p))
  for (const p of arr(review?.meta?.shareStats?.projects)) if (str(p)) projects.add(str(p))
  if (str(review?.meta?.intention)) push(`用户当时写下的意图：${stripCite(review.meta.intention).slice(0, 240)}\n`)

  const addCards = (dom, cards) => {
    for (const card of arr(cards)) {
      if (!card || typeof card !== 'object') continue
      const label = [dom, str(card.dimension), str(card.eventTitle || card.title)].filter(Boolean).join(' · ')
      if (!push(`### ${label}`)) return
      if (str(card.shareDate)) push(`时间：${str(card.shareDate)}`)
      if (str(card.body)) push(`切片：${stripCite(card.body).replace(/\s+/g, ' ').slice(0, 200)}`)
      for (const ev of arr(card.evidence).slice(0, 2)) {
        if (!addQuote(ev?.quote, ev?.where)) return
      }
      push('')
    }
  }
  addCards('H', review?.mirrors)
  addCards('A', review?.ai_side?.mirrors)
  addCards('S', review?.society)
  addCards('I', review?.self)
  addCards('I', review?.inner)

  return {
    text: lines.join('\n').trim(),
    byId,
    byRef,
    count: seq,
    projects: [...projects].slice(0, 16),
  }
}

export function memoryPrompt({ contextText, rangeLabel = '', projects = [], lang = 'zh' }) {
  const code = String(lang || 'zh').slice(0, 2).toLowerCase()
  const langName = LANG_NAME[code] || LANG_NAME.en
  return {
    system: [
      `请你用 ${langName} 为这段时间写一份「01 记忆空间」编辑部年鉴（Memory Space）。`,
      '它呈现为一期安静耐看的艺术杂志画册：先从覆盖全周期的真实记录里，挑出最值得记住的几件项目或事件（宁缺毋滥，有几件写几件），再用一年后本人也一眼读懂的平实语言讲清楚。',
      '【写作原则】',
      '1. 先定事件，再展开：先想清这段时间真正推进了哪几件事，每件事独立一条，标题简短具体（6–14 字，只说一件事的名字，像栏目名），不要把多件无关事拼成逗号长句。',
      '2. 绝不复读：`summary` 只交代当时为什么起念或背景（1 句平实的话）；下面的 `beats` 只写后来新发生的转折、卡点或落点，不要把 `summary` 里说过的事再念一遍。',
      '3. 面向本人写人话：用日常可读的中文/目标语言概括目标和成果，跳过一次性测试回执、临时脚本代号和内部接口细节；那些只留在底层原话证据里，不上标题与正文。',
      '4. 平实克制，像杂志编辑：`headline` 用一个短语概括这一期的一条主脉络（最多 16 字，或留空，不与封面总标题抢戏）；`lead` **可以留空**，要写就用一句大白话。',
      '5. 只记真实发生过的事与当时状态，不打分、不派任务、不贴说教；把深夜插曲、疲惫或一闪而过的念头自然放进 `scraps`，每条必须挂真实原话出处。',
      '【结构（按真实分量取舍，不需要填满上限）】',
      '- headline：简短具体的短题名（建议 6–16 字，可留空）',
      '- lead：可选（可留空），最多 1 句平实的话',
      '- threads：这一期真正推进过的项目或事件（1–6 条，每条含 id/title/group[main|life]/cat[build|write|life|setup]/span/status[done|active|paused|pivoted]/summary/beats，beats 最多 6 条，每条含 label[可留空]/note/date/kind[start|turn|pause|land]/evidence）。持续推进的工作、产品、写作、研究统一归入 main；出行、阅读、日常随想归入 life。',
      '- drawers：次要支线（0–6 条，含 id/title/span/status/summary/outcome/evidence）',
      '- works：这段时间真正落地交付的成品目录（0–6 条，有真实成品才写，含 id/title/tag/outcome/date/evidence）',
      '- stages：跨度超过两周时，提炼 2–5 个阶段重心关键词（含 when/word[2–4字]/note[一句短话]）',
      '- scraps：人味碎片、深夜插曲或突发念头（0–8 条，含 id/title/note/kind[quest|mood|spark|detour]/date/evidence）',
      '- openEnds：确实还悬着没收尾的事（0–6 条，含 id/title/where/note/evidence）',
      '所有 evidence 只用材料里的真实短编号 [{"id":"E01","hint":"原话里2到10字的连续锚词"}]，短编号 [E##] 不要写进标题或正文。',
      '只返回合法 JSON：{"headline":"","lead":"","threads":[{"id":"th-1","title":"","group":"main","cat":"build","span":"","status":"active","summary":"","beats":[{"label":"","note":"","date":"","kind":"start","evidence":[{"id":"E01","hint":""}]}]}],"drawers":[{"id":"dr-1","title":"","span":"","status":"done","summary":"","outcome":"","evidence":[{"id":"E01","hint":""}]}],"works":[{"id":"wk-1","title":"","tag":"","outcome":"","date":"","evidence":[{"id":"E01","hint":""}]}],"stages":[{"when":"","word":"","note":""}],"scraps":[{"id":"sc-1","title":"","note":"","kind":"spark","date":"","evidence":[{"id":"E01","hint":""}]}],"openEnds":[{"id":"oe-1","title":"","where":"","note":"","evidence":[{"id":"E01","hint":""}]}]}',
    ].join('\n\n'),
    user: [
      rangeLabel ? `本期时间范围：${rangeLabel}` : '',
      projects.length ? `记录中出现的工作区/项目：${projects.join('、')}` : '',
      '【覆盖全周期的本期真实记录】',
      contextText || '（暂无摘录）',
    ].filter(Boolean).join('\n\n'),
  }
}

export function normalizeMemorySpace(raw, { byId = new Map(), byRef = new Map(), plain = null, generatedAt = '' } = {}) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const cf = (v, max) => cleanText(v, max, plain)
  const headline = cf(raw.headline, 48)
  const lead = cf(raw.lead, 240)
  const seenIds = new Set()
  const takeId = (rawId, prefix, idx) => {
    const cleaned = str(rawId)
    if (SAFE_KEY.test(cleaned) && !seenIds.has(cleaned)) {
      seenIds.add(cleaned)
      return cleaned
    }
    let n = idx + 1
    let fallback = `${prefix}-${n}`
    while (seenIds.has(fallback)) fallback = `${prefix}-${++n}`
    seenIds.add(fallback)
    return fallback
  }

  const threads = []
  for (const [i, item] of arr(raw.threads).entries()) {
    if (!item || typeof item !== 'object') continue
    const title = cf(item.title, 48)
    const summary = cf(item.summary, 180)
    if (!title) continue
    const beats = []
    for (const beat of arr(item.beats).slice(0, 8)) {
      if (!beat || typeof beat !== 'object') continue
      const label = cf(beat.label, 36)
      const note = cf(beat.note, 140)
      if (!label && !note) continue
      const ev = collectEvidence(beat.evidence, byId, byRef)
      const kind = BEAT_KIND_SET.has(str(beat.kind)) ? str(beat.kind) : 'turn'
      beats.push({
        label: label || note.slice(0, 14),
        note,
        date: cf(beat.date, 32) || (ev[0] ? dateFromWhere(ev[0].where) : ''),
        kind,
        ...(ev.length ? { evidence: ev } : {}),
      })
    }
    const status = STATUS_SET.has(str(item.status)) ? str(item.status) : 'active'
    const cat = CAT_SET.has(str(item.cat)) ? str(item.cat) : ''
    const group = GROUP_SET.has(str(item.group)) ? str(item.group) : (cat === 'life' ? 'life' : 'main')
    const linkedDims = [...new Set(arr(item.linkedDims).map(d => str(d).toUpperCase()).filter(d => /^[HASI][1-6](?:\.\d+)?$/.test(d)))].slice(0, 4)
    const evFallback = collectEvidence(item.evidence, byId, byRef)
    if (!summary && !beats.length && !evFallback.length) continue
    threads.push({
      id: takeId(item.id, 'th', i),
      title,
      group,
      ...(cat ? { cat } : {}),
      span: cf(item.span, 48),
      status,
      summary,
      ...(linkedDims.length ? { linkedDims } : {}),
      ...(beats.length ? { beats } : {}),
      ...(evFallback.length ? { evidence: evFallback } : {}),
    })
    if (threads.length >= 6) break
  }

  const drawers = []
  for (const [i, item] of arr(raw.drawers).entries()) {
    if (!item || typeof item !== 'object') continue
    const title = cf(item.title, 48)
    const summary = cf(item.summary, 180)
    if (!title || !summary) continue
    const evidence = collectEvidence(item.evidence, byId, byRef)
    if (byId.size && !evidence.length) continue
    drawers.push({
      id: takeId(item.id, 'dr', i),
      title,
      span: cf(item.span, 48),
      status: STATUS_SET.has(str(item.status)) ? str(item.status) : 'active',
      summary,
      outcome: cf(item.outcome, 90),
      evidence,
    })
    if (drawers.length >= 8) break
  }

  const works = []
  for (const [i, item] of arr(raw.works).entries()) {
    if (!item || typeof item !== 'object') continue
    const title = cf(item.title, 48)
    const outcome = cf(item.outcome, 160)
    if (!title || !outcome) continue
    const evidence = collectEvidence(item.evidence, byId, byRef)
    if (byId.size && !evidence.length) continue
    works.push({
      id: takeId(item.id, 'wk', i),
      title,
      tag: cf(item.tag, 20),
      outcome,
      date: cf(item.date, 32) || (evidence[0] ? dateFromWhere(evidence[0].where) : ''),
      evidence,
    })
    if (works.length >= 8) break
  }

  const stages = []
  for (const item of arr(raw.stages).slice(0, 5)) {
    if (!item || typeof item !== 'object') continue
    const word = cf(item.word, 16)
    const when = cf(item.when, 28)
    const note = cf(item.note, 90)
    if (!word) continue
    stages.push({ when, word, note })
  }

  const scraps = []
  for (const [i, item] of arr(raw.scraps).entries()) {
    if (!item || typeof item !== 'object') continue
    const title = cf(item.title, 40)
    const note = cf(item.note, 180)
    if (!title && !note) continue
    const evidence = collectEvidence(item.evidence, byId, byRef)
    if (byId.size && !evidence.length) continue
    const kind = SCRAP_KIND_SET.has(str(item.kind)) ? str(item.kind) : 'spark'
    scraps.push({
      id: takeId(item.id, 'sc', i),
      title: title || note.slice(0, 16),
      note,
      kind,
      date: cf(item.date, 32) || (evidence[0] ? dateFromWhere(evidence[0].where) : ''),
      evidence,
    })
    if (scraps.length >= 10) break
  }

  const openEnds = []
  for (const [i, item] of arr(raw.openEnds).entries()) {
    if (!item || typeof item !== 'object') continue
    const title = cf(item.title, 44)
    const note = cf(item.note, 150)
    if (!title) continue
    const evidence = collectEvidence(item.evidence, byId, byRef)
    if (byId.size && !evidence.length) continue
    openEnds.push({
      id: takeId(item.id, 'oe', i),
      title,
      where: cf(item.where, 80),
      note,
      evidence,
    })
    if (openEnds.length >= 6) break
  }

  if (!threads.length && !drawers.length && !works.length && !scraps.length && !openEnds.length) return null
  return {
    version: 2,
    source: 'curated',
    generatedAt: generatedAt || new Date().toISOString().slice(0, 10),
    ...(headline ? { headline } : {}),
    ...(lead ? { lead } : {}),
    threads,
    drawers,
    ...(works.length ? { works } : {}),
    ...(stages.length ? { stages } : {}),
    scraps,
    openEnds,
  }
}

/**
 * Pure local deterministic skeleton from an existing review's cards, dates, and projects.
 * Honest fallback when no curated memory snapshot has been run yet.
 */
export function buildLocalMemorySkeleton(review) {
  if (!review || typeof review !== 'object') return null
  const isStrictPublic = card => {
    if (!card || typeof card !== 'object') return false
    const dom = str(card.domain).toLowerCase()
    const dim = str(card.dimension).toUpperCase()
    if (dom === 'i' || dom === 'self' || dom === 'inner' || /^I[1-6]/i.test(dim) || /自我观察|写给你自己的信/.test(str(card.title))) return false
    return /^[HAS][1-5](?:\.\d+)?(?:$|[^A-Za-z0-9])/i.test(dim)
  }
  const allPublic = [
    ...arr(review.mirrors).filter(isStrictPublic).map(c => ({ ...c, _dom: 'H' })),
    ...arr(review.ai_side?.mirrors).filter(isStrictPublic).map(c => ({ ...c, _dom: 'A' })),
    ...arr(review.society).filter(isStrictPublic).map(c => ({ ...c, _dom: 'S' })),
  ]
  const allSelf = [...arr(review.self), ...arr(review.inner)].filter(c => c && typeof c === 'object')
  if (!allPublic.length && !allSelf.length) return null

  const byProject = new Map()
  for (const card of allPublic) {
    const ev0 = arr(card.evidence)[0]
    const proj = projectFromWhere(ev0?.where) || card._dom
    if (!byProject.has(proj)) byProject.set(proj, [])
    byProject.get(proj).push(card)
  }
  const sortedGroups = [...byProject.entries()].sort((a, b) => b[1].length - a[1].length)
  const threads = []
  const drawers = []

  sortedGroups.forEach(([proj, cards], idx) => {
    const dates = cards.flatMap(c => arr(c.evidence).map(e => dateFromWhere(e?.where))).filter(Boolean).sort()
    const span = dates.length >= 2 && dates[0] !== dates[dates.length - 1]
      ? `${dates[0].slice(5)} — ${dates[dates.length - 1].slice(5)}`
      : (dates[0] || str(review.meta?.range))
    const label = ['H', 'A', 'S'].includes(proj)
      ? ({ H: '协作推进与习惯', A: 'AI 协作核验', S: '对外产出与把关' })[proj]
      : proj
    if (idx === 0) {
      threads.push({
        id: 'local-th-1',
        title: label,
        group: 'main',
        cat: proj === 'S' ? 'write' : 'build',
        span,
        status: 'active',
        summary: str(cards[0]?.eventTitle || cards[0]?.title).slice(0, 120),
        linkedDims: [...new Set(cards.map(c => str(c.dimension).toUpperCase()).filter(Boolean))].slice(0, 3),
        beats: cards.slice(0, 4).map((c, bi) => {
          const ev = arr(c.evidence).slice(0, 1).filter(e => e?.quote).map(e => ({ quote: str(e.quote).slice(0, 220), where: str(e.where) }))
          return {
            label: str(c.title).slice(0, 24) || label,
            note: str(c.eventTitle || c.body).slice(0, 90),
            date: ev[0] ? dateFromWhere(ev[0].where) : '',
            kind: bi === 0 ? 'start' : (bi === cards.slice(0, 4).length - 1 ? 'land' : 'turn'),
            ...(ev.length ? { evidence: ev } : {}),
          }
        }),
      })
    } else if (drawers.length < 4) {
      const ev = arr(cards[0]?.evidence).slice(0, 1).filter(e => e?.quote).map(e => ({ quote: str(e.quote).slice(0, 220), where: str(e.where) }))
      drawers.push({
        id: `local-dr-${drawers.length + 1}`,
        title: label,
        span,
        status: 'active',
        summary: str(cards[0]?.eventTitle || cards[0]?.title).slice(0, 110),
        outcome: cards.length > 1 ? `${cards.length} 处切片记录` : '',
        evidence: ev,
      })
    }
  })

  const scraps = allSelf.slice(0, 3).map((c, i) => {
    const ev = arr(c.evidence).slice(0, 1).filter(e => e?.quote).map(e => ({ quote: str(e.quote).slice(0, 220), where: str(e.where) }))
    return {
      id: `local-sc-${i + 1}`,
      isSelf: true,
      title: str(c.title).slice(0, 28) || '当时的片刻',
      note: str(c.eventTitle || c.body).slice(0, 110),
      kind: /^I[16]/i.test(str(c.dimension)) ? 'mood' : 'spark',
      date: ev[0] ? dateFromWhere(ev[0].where) : '',
      evidence: ev,
    }
  })

  return {
    version: 2,
    source: 'local',
    generatedAt: str(review.meta?.createdAt).slice(0, 10),
    headline: '',
    lead: '',
    threads,
    drawers,
    scraps,
    openEnds: [],
  }
}

export function sanitizeMemoryEdits(raw) {
  const input = raw && typeof raw === 'object' ? raw : {}
  const pinned = [...new Set(arr(input.pinned).filter(id => typeof id === 'string' && SAFE_KEY.test(id)))].slice(0, 30)
  const hidden = [...new Set(arr(input.hidden).filter(id => typeof id === 'string' && SAFE_KEY.test(id)))].slice(0, 30)
  const notes = {}
  if (input.notes && typeof input.notes === 'object' && !Array.isArray(input.notes)) {
    for (const [key, val] of Object.entries(input.notes).slice(0, 40)) {
      if (!SAFE_KEY.test(key) || typeof val !== 'string') continue
      const cleaned = [...val.replace(/[\r\n]+/g, ' ').trim()].slice(0, 120).join('').trim()
      if (cleaned) notes[key] = cleaned
    }
  }
  return { pinned, hidden, notes }
}

export function mergeMemoryForView(review) {
  const base = (review?.memory && typeof review.memory === 'object' && (
    arr(review.memory.threads).length || arr(review.memory.drawers).length ||
    arr(review.memory.works).length || arr(review.memory.scraps).length ||
    arr(review.memory.openEnds).length
  )) ? review.memory : buildLocalMemorySkeleton(review)
  if (!base) return null
  const edits = sanitizeMemoryEdits(review?.memoryEdits)
  return { base, edits }
}

export function filterMemoryForExport(review, { includeSelf = true } = {}) {
  const merged = mergeMemoryForView(review)
  if (!merged) return null
  const { base, edits } = merged
  const hiddenSet = new Set(edits.hidden)
  const pinnedSet = new Set(edits.pinned)
  const order = items => [...items].sort((a, b) => (pinnedSet.has(b.id) ? 1 : 0) - (pinnedSet.has(a.id) ? 1 : 0))
  const decorate = items => order(arr(items).filter(x => x && !hiddenSet.has(x.id))).map(x => ({
    ...x,
    pinned: pinnedSet.has(x.id),
    ...(includeSelf && edits.notes[x.id] ? { userNote: edits.notes[x.id] } : {}),
  }))
  const scraps = decorate(arr(base.scraps).filter(x => includeSelf || (x?.kind !== 'mood' && !x?.isSelf && !/^local-sc-/.test(String(x?.id || '')))))
  const threads = decorate(base.threads)
  const drawers = decorate(base.drawers)
  const works = decorate(base.works)
  const stages = arr(base.stages).filter(x => x && str(x.word)).slice(0, 5)
  const openEnds = decorate(base.openEnds)
  if (!threads.length && !drawers.length && !works.length && !scraps.length && !openEnds.length) return null
  return {
    source: base.source || 'curated',
    headline: base.headline || '',
    lead: base.lead || '',
    threads,
    drawers,
    ...(works.length ? { works } : {}),
    ...(stages.length ? { stages } : {}),
    scraps,
    openEnds,
  }
}
