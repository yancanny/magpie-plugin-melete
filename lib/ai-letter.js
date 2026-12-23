// Semi-open "Letter from AI": free speech from a candid, equal partner grounded in real records.
// Product constrains only role, factual honesty, and presentation container — ~80% open creative freedom.
import { normalizeModelIdentity } from './free-review.mjs'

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
 * Assemble real collaboration context for the AI letter and index citable quotes as [E01], [E02]...
 * scope='full' (default) reads the entire review (H/A/S + I + portraitTraits + advice + experiments).
 * scope='public' limits input to H/A/S only (opt-in when the user wants a letter safe for public sharing).
 */
export function buildAiLetterInput(reviewOrCards, { scope = 'full', maxChars = 14000 } = {}) {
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
    const record = { id, key: where || id, quote: quote.slice(0, 260), where: where || '' }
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

  const addEntry = (domain, dim, title, eventTitle, body, judgment, counter, shareDate, shareMoment, evidence) => {
    const label = [domain, dim].filter(Boolean).join(' · ')
    const head = [label, eventTitle || title].filter(Boolean).join(' — ')
    if (head && !pushLine(`### ${head}`)) return
    if (title && eventTitle && title !== eventTitle) pushLine(`观察：${stripCite(title).slice(0, 120)}`)
    if (body) {
      const compact = stripCite(body).replace(/\s+/g, ' ').slice(0, 220)
      if (compact) pushLine(`细节：${compact}`)
    }
    if (judgment) pushLine(`依据：${stripCite(judgment).slice(0, 140)}`)
    if (counter) pushLine(`另一种可能：${stripCite(counter).slice(0, 140)}`)
    if (shareDate) pushLine(`时间：${stripCite(shareDate).slice(0, 32)}`)
    if (shareMoment) pushLine(`现场切片：${stripCite(shareMoment).slice(0, 100)}`)
    for (const ev of arr(evidence).slice(0, 3)) {
      if (!addQuote(ev?.quote, ev?.where)) break
    }
    pushLine('')
  }

  const pushCard = (domain, card) => {
    if (!card || typeof card !== 'object') return
    const dim = str(card.dimension)
    const isPrivate = /^I[1-6]/i.test(dim) || /^(?:self|inner)$/i.test(str(card.domain))
    if (mode === 'public' && isPrivate) return
    addEntry(
      domain, dim, str(card.title), str(card.eventTitle),
      str(card.body), str(card.judgment), str(card.counterHypothesis),
      str(card.shareDate), str(card.shareMoment), card.evidence,
    )
  }

  if (Array.isArray(reviewOrCards)) {
    for (const item of reviewOrCards) {
      if (!item) continue
      const dom = item.domain || String(item.dimension || '').slice(0, 1).toUpperCase() || 'H'
      if (mode === 'public' && dom === 'I') continue
      addEntry(
        dom, item.dimension, item.title, item.event || item.eventTitle,
        item.body, item.judgment, item.counterHypothesis,
        item.date || item.shareDate, item.moment || item.shareMoment,
        item.evidence || arr(item.quotes).map(q => ({ quote: q, where: item.date || '' })),
      )
    }
  } else if (reviewOrCards && typeof reviewOrCards === 'object') {
    if (str(reviewOrCards.prelude)) pushLine(`### 本期摘要\n${stripCite(reviewOrCards.prelude).slice(0, 360)}\n`)
    if (str(reviewOrCards.meta?.intention)) pushLine(`### 用户当时写下的意图\n${stripCite(reviewOrCards.meta.intention).slice(0, 260)}\n`)
    for (const card of arr(reviewOrCards.mirrors)) pushCard('H', card)
    for (const card of arr(reviewOrCards.ai_side?.mirrors)) pushCard('A', card)
    for (const card of arr(reviewOrCards.society)) pushCard('S', card)
    for (const [key, dom] of [['human', 'H'], ['ai', 'A'], ['society', 'S']]) {
      if (reviewOrCards.tooling?.[key]) pushCard(dom, reviewOrCards.tooling[key])
    }
    if (mode === 'full') {
      for (const card of arr(reviewOrCards.self)) pushCard('I', card)
      for (const card of arr(reviewOrCards.inner)) pushCard('I', card)
      if (Array.isArray(reviewOrCards.portraitTraits) && reviewOrCards.portraitTraits.length) {
        pushLine('### 自画像展签')
        for (const tr of reviewOrCards.portraitTraits.slice(0, 8)) {
          if (!tr?.title) continue
          pushLine(`- ${tr.slot || ''} · ${stripCite(tr.title)}：${stripCite(tr.blurb || '').slice(0, 120)}${tr.altRead ? '（另一面：' + stripCite(tr.altRead).slice(0, 80) + '）' : ''}`)
          for (const ev of arr(tr.evidence).slice(0, 1)) addQuote(ev?.quote, ev?.where)
        }
        pushLine('')
      }
      if (str(reviewOrCards.self_letter)) pushLine(`### 既有自述备忘\n${stripCite(reviewOrCards.self_letter).slice(0, 400)}\n`)
    }
    const qDomains = mode === 'full' ? ['H', 'A', 'S', 'I'] : ['H', 'A', 'S']
    const qs = qDomains.map(d => str(reviewOrCards.chapterQuestions?.[d]) ? `${d}: ${str(reviewOrCards.chapterQuestions[d])}` : '').filter(Boolean)
    if (qs.length) pushLine('### 章节问题\n' + qs.join('\n') + '\n')
    if (str(reviewOrCards.ai_side?.note_to_ai)) pushLine(`### 给 AI 的操作约束\n${stripCite(reviewOrCards.ai_side.note_to_ai).slice(0, 260)}\n`)
    if (Array.isArray(reviewOrCards.experiments) && reviewOrCards.experiments.length) {
      pushLine('### 曾设定的尝试\n' + reviewOrCards.experiments.slice(0, 2).map(e => `- ${stripCite(e?.try)}`).join('\n') + '\n')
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

// Convenience wrapper kept for explicit public-only callers and legacy tests.
export function buildPublicLetterInput(reviewOrCards) {
  return buildAiLetterInput(reviewOrCards, { scope: 'public' })
}

export function aiLetterPrompt({ publicText, contextText, scope = 'full', lang = 'zh', writerRole = 'unknown', rangeLabel = '', countHint = '' }) {
  const code = String(lang || 'zh').slice(0, 2).toLowerCase()
  const langName = LANG_NAME[code] || LANG_NAME.en
  const aiTerm = AI_TERM[code] || 'AI'
  const material = contextText || publicText || '（暂无可引用的摘录）'
  const roleHint = writerRole === 'reviewer-only'
    ? '执笔身份：你本次只负责读完这段记录后写信，未亲手参与那些旧对话；区分自己与当时对话里的模型，不冒认自己说过的话。'
    : writerRole === 'collaborator'
      ? '执笔身份：你在本期记录里实际参与了协作；可以自然以并肩合作过的搭档口吻落笔。'
      : '执笔身份：历史参与模型记录不完整；写信时如实立足眼前记录。'
  const scopeNote = scope === 'public'
    ? '材料范围：用户本次选择了仅使用公开协作记录（H / A / S）。'
    : '材料范围：下方包含本次复盘的完整真实记录（协作、AI 表现、对外互动与用户自述观察），可自由取舍使用。'

  return {
    system: [
      `请你以「直白搭档」的身份，用 ${langName} 给用户写一封信（AI 给用户的信 / Letter from AI）。`,
      '这是一次 AI 的自由发言，而非套模板的年度评价。你以直白、坦诚、平等、不讨好的搭档身份，在真实协作记录的基础上，自主表达欣赏、质疑、反思、分歧，或任何你觉得真正值得讨论的内容。',
      '主题、结构、切入点、情绪、节奏、篇幅和收尾完全由你决定——不必面面俱到，不必凑正反平衡，不必写标准结语。像真正有判断力的同行一样自由开口。',
      '【角色、事实边界与基本呈现】',
      `1. 第一人称「我」直接和「你」说话；提到历史记录里的其他模型或泛指时用「${aiTerm}」。`,
      '2. 忠于真实记录：引用、事件、数字和未见下文处如实写，不编造没发生过的事。鲜明的概括、判断或标签可以自然使用，并附上让你产生这一看法的具体依据；若涉及情绪或健康猜测，标明是猜测并写明「AI 的判断并不准确，请以医生的诊断为准」。',
      '3. 若信里引用或指向具体记录，可在 highlights 里附上 {"phrase":"信中出现的短句","id":"E01","hint":"对应原话里2到10字的连续锚词","alt":"另一种说得通的读法（可选）"}。短编号 [E##] 不要写进信件正文。',
      '4. 模型落款 colophon 由宿主按实测信息自动盖章，无需自行填写。',
      roleHint,
      scopeNote,
      '【呈现容器（全部可选，随你组合）】',
      '你可以只填 body 纯正文，也可以自由混排 blocks（kind 可选：p 正文段落 / h 小标题 / quote 引文含可选 note / aside 旁白或插话 / divider 分隔 / list 短条目列表）；title、dateLine、toneTag、salutation、signoff、ps、closingQuestion、highlights 均可按需填写或留空。',
      '只返回合法 JSON：{"title":"","dateLine":"","toneTag":"","salutation":"","blocks":[{"kind":"p","text":""}],"body":"","signoff":"","ps":"","closingQuestion":"","highlights":[{"phrase":"","id":"","hint":"","alt":""}]}',
    ].join('\n\n'),
    user: [
      rangeLabel ? `本期时间范围：${rangeLabel}` : '',
      countHint ? `参考背景：${countHint}` : '',
      '【本次协作记录】',
      material,
    ].filter(Boolean).join('\n\n'),
  }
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

  const verifiedColophon = colophon ? normalizeModelIdentity(colophon) : null
  const normalizedScope = scope === 'public' ? 'public' : 'full'
  return {
    version: 1,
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
