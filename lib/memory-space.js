// Step 01 "Memory Space" (Mneme Pro): per-issue almanac drawer snapshot.
// Combines a truthful local deterministic skeleton with an optional AI-curated layer
// grounded in [E##] verified excerpts. Allows human states, spontaneous moments, and
// local user edits (pin / hide / one-line personal footnote) persisted inside the review JSON.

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
const SAFE_KEY = /^[a-z0-9_:-]{1,48}$/i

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

/**
 * Assemble chronological event-stream context directly from the raw digest (`digest.text`).
 * Lets Memory Space see real events in time order instead of re-summarizing analyzed H/A/S/I cards.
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
    events.push({
      order: seq++,
      date,
      sortKey: date || '9999-99-99',
      proj,
      heading: currentHeading,
      role: isUser ? '你' : 'AI',
      quote,
      where,
    })
  }

  events.sort((a, b) => a.sortKey.localeCompare(b.sortKey) || a.order - b.order)

  const lines = []
  let totalChars = 0
  let idSeq = 0
  const push = line => {
    const next = String(line || '')
    if (totalChars + next.length > maxChars && idSeq > 0) return false
    lines.push(next)
    totalChars += next.length + 1
    return true
  }

  if (str(intention)) push(`用户当时写下的意图：${stripCite(intention).slice(0, 220)}\n`)

  let lastDate = ''
  for (const ev of events) {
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
      `请你用 ${langName} 为这段时间写一份「01 记忆空间」回想记录（Memory Space）。`,
      '它不是周报压缩包，也不是把素材平均分桶的工单清单。像帮朋友翻旧日历那样：先从按时间排列的真实记录里，挑出这一期最值得记下来的那几件事（宁缺毋滥，只有 1 件重要就只写 1 件，不要为了填满结构硬凑），再把每一件自然地讲给对方听。',
      '【写作原则】',
      '1. 先定事件，再展开：先想清「这一期真正发生了哪几件事」，每件事独立一个入口，有明显主次，不要每条都写成一样长的平行句。',
      '2. 绝不复读：`summary` 只交代当时为什么起念或背景（1 句平实的话）；下面的 `beats` 只写后来新发生的转折、卡点或落点，不要把 `summary` 里说过的事再念一遍。',
      '3. 说人话，不写 git log：节点直接写发生了什么（自然短句，可带当时的处境或原话气口），`label` 可留空或写自然短词，避免「先划真话边界 / 实际探测与验证 / 成片出炉后复核」这类抽象动宾工单名。',
      '4. 去排比总结腔：`headline` 写具体好记的短题名（别硬凑「X 与 Y 把抽屉」这类文学腔）；`lead` **可以留空**，要写就用一句平实的话，不要写「从 A，到 B，再到 C——这一年……」对仗句。',
      '5. 只记真实发生过的事与当时状态，不打分、不派整改作业、不猜维度编号；允许把深夜插曲、疲惫或突发小念头自然放进 `scraps`，每条必须挂真实原话出处。',
      '【结构（全按真实分量取舍，不需要填满上限）】',
      '- headline：简短具体的题名',
      '- lead：可选（可留空），最多 1 句大白话',
      '- threads：这一期真正占篇幅的主角事件（1–4 条，有几件写几件，每条含 id/title/span/status[done|active|paused|pivoted]/summary/beats，beats 最多 8 条，每条含 label[可留空]/note/date/kind[start|turn|pause|land]/evidence）',
      '- drawers：同期顺带推进或反复冒头的支线（0–8 条，含 id/title/span/status/summary/outcome/evidence）',
      '- scraps：当时的人味碎片、深夜插曲或一闪而过的念头（0–10 条，含 id/title/note/kind[quest|mood|spark|detour]/date/evidence）',
      '- openEnds：真的还悬着没收尾的事（0–6 条，含 id/title/where/note/evidence）',
      '所有 evidence 只用材料里的真实短编号 [{"id":"E01","hint":"原话里2到10字的连续锚词"}]，短编号 [E##] 不要写进标题或正文。',
      '只返回合法 JSON：{"headline":"","lead":"","threads":[{"id":"th-1","title":"","span":"","status":"active","summary":"","beats":[{"label":"","note":"","date":"","kind":"start","evidence":[{"id":"E01","hint":""}]}]}],"drawers":[{"id":"dr-1","title":"","span":"","status":"done","summary":"","outcome":"","evidence":[{"id":"E01","hint":""}]}],"scraps":[{"id":"sc-1","title":"","note":"","kind":"spark","date":"","evidence":[{"id":"E01","hint":""}]}],"openEnds":[{"id":"oe-1","title":"","where":"","note":"","evidence":[{"id":"E01","hint":""}]}]}',
    ].join('\n\n'),
    user: [
      rangeLabel ? `本期时间范围：${rangeLabel}` : '',
      projects.length ? `记录中出现的工作区/项目：${projects.join('、')}` : '',
      '【按时间排列的本期真实记录】',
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
    const linkedDims = [...new Set(arr(item.linkedDims).map(d => str(d).toUpperCase()).filter(d => /^[HASI][1-6](?:\.\d+)?$/.test(d)))].slice(0, 4)
    const evFallback = collectEvidence(item.evidence, byId, byRef)
    if (!summary && !beats.length && !evFallback.length) continue
    threads.push({
      id: takeId(item.id, 'th', i),
      title,
      span: cf(item.span, 48),
      status,
      summary,
      ...(linkedDims.length ? { linkedDims } : {}),
      ...(beats.length ? { beats } : {}),
      ...(evFallback.length ? { evidence: evFallback } : {}),
    })
    if (threads.length >= 4) break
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

  if (!threads.length && !drawers.length && !scraps.length && !openEnds.length) return null
  return {
    version: 1,
    source: 'curated',
    generatedAt: generatedAt || new Date().toISOString().slice(0, 10),
    ...(headline ? { headline } : {}),
    ...(lead ? { lead } : {}),
    threads,
    drawers,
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
    version: 1,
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
    arr(review.memory.scraps).length || arr(review.memory.openEnds).length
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
  const openEnds = decorate(base.openEnds)
  if (!threads.length && !drawers.length && !scraps.length && !openEnds.length) return null
  return {
    source: base.source || 'curated',
    headline: base.headline || '',
    lead: base.lead || '',
    threads,
    drawers,
    scraps,
    openEnds,
  }
}
