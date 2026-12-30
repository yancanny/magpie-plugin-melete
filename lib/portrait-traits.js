// Museum-placard observer traits for Step 04 (Self-Portrait) top constellation.
// Grounded in user-only evidence in domain I; bold labels and tentative guesses are welcome.
// When health/condition terms appear, mark hasHealthCue so the UI displays the clinician reminder.

export const PORTRAIT_TRAIT_SLOTS = [
  'aura',
  'taste',
  'tell',
  'taboo',
  'power',
  'element',
  'compass',
  'omen',
]

export const PORTRAIT_SLOT_LABELS = {
  zh: {
    aura: '整体气质',
    taste: '工作偏好',
    tell: '常见习惯',
    taboo: '明确雷区',
    power: '拿手做法',
    element: '活跃节奏',
    compass: '自我认知',
    omen: '小观察',
  },
  en: {
    aura: 'Overall style',
    taste: 'Preference',
    tell: 'Habit',
    taboo: 'Hard limit',
    power: 'Strength',
    element: 'Rhythm',
    compass: 'Self-view',
    omen: 'Side note',
  },
  ja: {
    aura: '全体の傾向',
    taste: '作業の好み',
    tell: 'よくある癖',
    taboo: '明確な線引き',
    power: '得意な進め方',
    element: '活動リズム',
    compass: '自己認識',
    omen: 'ひとこと観察',
  },
  ko: {
    aura: '전반적 성향',
    taste: '작업 선호',
    tell: '자주 보이는 습관',
    taboo: '분명한 기준',
    power: '강점 방식',
    element: '활동 리듬',
    compass: '자기 인식',
    omen: '작은 관찰',
  },
  es: {
    aura: 'Estilo general',
    taste: 'Preferencia',
    tell: 'Hábito',
    taboo: 'Límite claro',
    power: 'Punto fuerte',
    element: 'Ritmo',
    compass: 'Autopercepción',
    omen: 'Nota breve',
  },
  fr: {
    aura: 'Style général',
    taste: 'Préférence',
    tell: 'Habitude',
    taboo: 'Limite claire',
    power: 'Point fort',
    element: 'Rythme',
    compass: 'Perception de soi',
    omen: 'Note brève',
  },
  de: {
    aura: 'Gesamtstil',
    taste: 'Vorliebe',
    tell: 'Gewohnheit',
    taboo: 'Klare Grenze',
    power: 'Stärke',
    element: 'Rhythmus',
    compass: 'Selbstbild',
    omen: 'Randnotiz',
  },
  ru: {
    aura: 'Общий стиль',
    taste: 'Предпочтение',
    tell: 'Привычка',
    taboo: 'Чёткая граница',
    power: 'Сильная сторона',
    element: 'Ритм',
    compass: 'Самооценка',
    omen: 'Короткая заметка',
  },
  pt: {
    aura: 'Estilo geral',
    taste: 'Preferência',
    tell: 'Hábito',
    taboo: 'Limite claro',
    power: 'Ponto forte',
    element: 'Ritmo',
    compass: 'Autopercepção',
    omen: 'Nota breve',
  },
}

export const PORTRAIT_TRAIT_PROMPT = [
  '除了 cards（下方客观专业分析档案），请在同一个 JSON 中额外返回 portraitTraits（最多 8 张）：',
  '它们是陈列在雕塑两侧的简短观察标签，站在旁观者视角，用日常直白的中文直接下结论，让没看过原对话的人一眼看懂。每条踩在用户亲述的原话上（若提及情绪或健康猜测，标明是猜测并附上依据，界面会自动附医生诊断提醒）。',
  '- slot：从以下 8 个角度中挑选，不重复：aura（整体气质）/ taste（工作偏好）/ tell（常见习惯）/ taboo（明确雷区）/ power（拿手做法）/ element（活跃节奏）/ compass（自我认知）/ omen（小观察）',
  '- badge：可选 2–4 字平实分类标签（如「偏好」「边界」「节奏」），若与 slot 同义可留空',
  '- title：6–16 字直白清晰的判断或定义（一眼看懂结论，无需猜隐喻）',
  '- blurb：14–40 字简洁依据，点明凭什么这样判断',
  '- altRead：可选一句客观的另一种解释（≤32 字）',
  '- evidence：1–2 条来自用户亲述的 [{"id":"E01","hint":"3到6字锚词"}]',
].join('\n')

const SLOT_SET = new Set(PORTRAIT_TRAIT_SLOTS)
const str = value => typeof value === 'string' ? value.trim() : ''
const list = value => Array.isArray(value) ? value : []
const HEALTH_CUE_RE = /抑郁|焦虑|双相|精神分裂|失眠|ADHD|自闭|病|症|药|医生|临床|diagnos|depress|anxiety|bipolar|insomnia|disorder|medical|clinic/i

export function normalizePortraitTraits(rawTraits, collectEvidenceFn, plainFn) {
  const seen = new Set()
  const out = []
  for (const item of list(rawTraits)) {
    if (!item || typeof item !== 'object') continue
    const rawSlot = str(item.slot).toLowerCase()
    const slot = SLOT_SET.has(rawSlot) ? rawSlot : PORTRAIT_TRAIT_SLOTS.find(s => !seen.has(s)) || ''
    if (!slot || seen.has(slot)) continue
    const title = [...plainFn(item.title)].slice(0, 28).join('').trim()
    const blurb = [...plainFn(item.blurb)].slice(0, 140).join('').trim()
    const badge = [...plainFn(item.badge)].slice(0, 16).join('').trim()
    const altRead = [...plainFn(item.altRead)].slice(0, 100).join('').trim()
    const evidence = collectEvidenceFn(item.evidence)
    if (!title || !blurb || !evidence.length) continue
    const hasHealthCue = HEALTH_CUE_RE.test(`${title}\n${blurb}\n${altRead}`)
    seen.add(slot)
    out.push({
      slot,
      ...(badge ? { badge } : {}),
      title,
      blurb,
      ...(altRead ? { altRead } : {}),
      ...(hasHealthCue ? { hasHealthCue: true } : {}),
      evidence: evidence.slice(0, 2),
    })
    if (out.length >= 8) break
  }
  return out
}
