// Melete 自由复盘、封面标题/日期、多语言页脚与 4 页上限分页共用模块（纯 ESM、零依赖）。
// 单一来源：melete/scripts/free-review.mjs，由 tools/sync-lens.mjs 分发至各端。

export const MELETE_SKILL_URL = 'https://github.com/yancanny/melete-skill';
export const MAX_FREE_PAGES = 4;
export const COVER_KINDS = ['book', 'quote', 'question', 'image', 'entry', 'time', 'objects', 'ellipsis', 'note', 'silent'];
export const FREE_LAYOUTS = ['editorial', 'bento', 'masonry'];
export const CARD_TONES = ['rose', 'indigo', 'amber', 'jade', 'plum', 'sky'];
export const NEW_ARTIFACT_TYPES = ['ingredients', 'cutout', 'applause', 'credits', 'domino', 'volvelle', 'echo', 'erasurePoem', 'weatherMap', 'promiseLedger', 'decisionMatrix', 'evidenceIndex', 'circadianDial', 'palimpsest', 'marginNotes'];
export const WEATHER_KINDS = ['high', 'low', 'front', 'rain', 'clear'];
export const IDENTITY_BASES = ['response', 'host-selected', 'platform-only', 'unknown'];
export const WRITER_ROLES = ['collaborator', 'reviewer-only', 'unknown'];
export const SELF_PORTRAIT_FORMS = [
  { id: 'bio', labels: { zh: '自述', en: 'Self-intro', ja: '自己紹介', ko: '자기소개', es: 'Autobiografía breve', fr: 'Présentation', de: 'Kurzbio', ru: 'О себе', pt: 'Apresentação' } },
  { id: 'resume', labels: { zh: '简历', en: 'Partner resume', ja: '相棒の履歴書', ko: '파트너 이력서', es: 'Currículo', fr: 'CV de binôme', de: 'Steckbrief', ru: 'Резюме', pt: 'Currículo' } },
  { id: 'qa', labels: { zh: '自问自答', en: 'Self Q&A', ja: '一問一答', ko: '자문자답', es: 'Preguntas propias', fr: 'Auto-entretien', de: 'Selbstinterview', ru: 'Вопросы к себе', pt: 'Autoentrevista' } },
  { id: 'diary', labels: { zh: '搭档日记', en: 'Partner diary', ja: '相棒の日記', ko: '파트너 일기', es: 'Diario breve', fr: 'Journal', de: 'Tagebuch', ru: 'Дневник', pt: 'Diário' } },
  { id: 'selfReview', labels: { zh: '自我评价', en: 'Self-review', ja: '自己評価', ko: '자기 평가', es: 'Autoevaluación', fr: 'Auto-évaluation', de: 'Selbsteinschätzung', ru: 'Самооценка', pt: 'Autoavaliação' } },
  { id: 'letterFuture', labels: { zh: '给未来的留言', en: 'Note to the future', ja: '未来へのひとこと', ko: '미래에 남기는 말', es: 'Nota al futuro', fr: 'Mot pour plus tard', de: 'Notiz für später', ru: 'Записка в будущее', pt: 'Recado ao futuro' } },
  { id: 'colophon', labels: { zh: '扉页小传', en: 'Colophon bio', ja: '奥付小伝', ko: '판권 소전', es: 'Colofón', fr: 'Colophon', de: 'Kolophon', ru: 'Колофон', pt: 'Colofão' } },
  { id: 'marginDefense', labels: { zh: '辩护词', en: 'Case for myself', ja: '弁明メモ', ko: '변론 메모', es: 'Defensa breve', fr: 'Plaidoyer bref', de: 'Plädoyer', ru: 'Речь в защиту', pt: 'Defesa breve' } },
];

export function selfPortraitFormLabel(formId, lang = 'zh') {
  const code = normalizeLangCode(lang);
  const found = SELF_PORTRAIT_FORMS.find(f => f.id === formId);
  return found ? (found.labels[code] || found.labels.en) : '';
}

function hashSeed(seed = '') {
  let h = 2166136261 >>> 0;
  for (const ch of String(seed || '')) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Deterministically draw 2 optional creative directions for the self-portrait.
 * Forms present in recentForms get lower probability weight to avoid repeating consecutive issues.
 */
export function drawSelfPortraitDirections(seed = '', recentForms = []) {
  let h = hashSeed(seed || String(Date.now()));
  const nextRand = () => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    return h / 4294967296;
  };
  const recentSet = new Set(Array.isArray(recentForms) ? recentForms.map(x => String(x || '').trim()).filter(Boolean) : []);
  const pool = SELF_PORTRAIT_FORMS.map(f => ({
    ...f,
    weight: recentSet.has(f.id) ? 0.2 : 1.0,
  }));
  const picked = [];
  while (picked.length < 2 && pool.length) {
    const total = pool.reduce((s, item) => s + item.weight, 0);
    let r = nextRand() * total;
    let pickIdx = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      r -= pool[i].weight;
      if (r <= 0) { pickIdx = i; break; }
    }
    picked.push(pool.splice(pickIdx, 1)[0]);
  }
  return picked.map(({ id, labels }) => ({ id, labels }));
}

const ARTIFACT_LABELS = {
  zh: {
    pendingTail: '未见下文',
    allergen: '致敏原提示',
    weightMain: '主料', weightSub: '辅料', weightDash: '佐料', weightTrace: '一撮',
    cutoutDropped: '被否掉的', cutoutKept: '留下来的', punchAction: '跳出选项',
    applauseSolo: 'SOLO 去附和', applauseDiff: '词义对照', applauseEcho: '复述/附和', applauseFresh: '独立增量', applauseDefence: '替它辩一句', applauseUser: '你说', applauseAi: 'AI 说',
    creditsPlay: '依次点亮', creditsReset: '重看',
    dominoPush: '推一下', dominoReset: '扶起来',
    volvelleMisread: 'AI 曾误解为',
    echoFrom: '当初', echoTo: '后来', echoSeam: '接上了', echoClaim: '认领联',
    poemSource: '摘编自公开原话', poemReveal: '看原句', poemFold: '只看诗',
    wxKicker: '协作天气图', wxHigh: '高压', wxLow: '低压', wxFront: '冷锋', wxRain: '雨区', wxClear: '转晴',
    plAll: '全部', plDone: '已兑现', plShift: '改了口', plHold: '先搁着', plOpen: '未见下文', plFrom: '当初', plTo: '后来',
    mxDim: '维度', mxPicked: '你拍的板', mxEmpty: '未发生 / 未见下文', mxHint: '点击单元格查看原话',
    evClaims: '核心观察', evSources: '可核对出处', evOne: '1 处出处', evMulti: '{n} 处互证',
    cdUnit: '次发起', cdNote: '仅呈现使用时间线索，不做健康推断。', cdNoQuote: '该时段暂无摘录原话',
    palVer: '版本', palBase: '初版', palDiff: '相对上一版', palExpand: '全部展开', palFold: '逐版叠看',
    mnAlt: '另一种读法',
  },
  en: {
    pendingTail: 'No record after this',
    allergen: 'Allergen note',
    weightMain: 'Base', weightSub: 'Secondary', weightDash: 'Pinch', weightTrace: 'Trace',
    cutoutDropped: 'Dropped', cutoutKept: 'Kept', punchAction: 'Step outside',
    applauseSolo: 'SOLO', applauseDiff: 'Meaning shift', applauseEcho: 'Echo', applauseFresh: 'New signal', applauseDefence: 'In its defence', applauseUser: 'You said', applauseAi: 'AI said',
    creditsPlay: 'Spotlight', creditsReset: 'Reset',
    dominoPush: 'Push', dominoReset: 'Stand up',
    volvelleMisread: 'AI misread as',
    echoFrom: 'Earlier', echoTo: 'Later', echoSeam: 'Reused', echoClaim: 'Claim slip',
    poemSource: 'Excerpted from public quotes', poemReveal: 'Originals', poemFold: 'Poem only',
    wxKicker: 'Weather Fax', wxHigh: 'High', wxLow: 'Low', wxFront: 'Front', wxRain: 'Rain', wxClear: 'Clearing',
    plAll: 'All', plDone: 'Done', plShift: 'Shifted', plHold: 'On hold', plOpen: 'No follow-up', plFrom: 'Earlier', plTo: 'Later',
    mxDim: 'Factor', mxPicked: 'Picked', mxEmpty: 'None recorded', mxHint: 'Tap a cell for its quote',
    evClaims: 'Observations', evSources: 'Verifiable sources', evOne: '1 source', evMulti: '{n} sources',
    cdUnit: 'starts', cdNote: 'Time-pattern clue only, not a health claim.', cdNoQuote: 'No quote excerpted for this hour',
    palVer: 'Draft', palBase: 'Initial', palDiff: 'vs. previous', palExpand: 'Show all', palFold: 'Layer view',
    mnAlt: 'Another reading',
  },
  ja: {
    pendingTail: 'その後の記録なし',
    allergen: 'アレルゲン注意',
    weightMain: '主原料', weightSub: '副原料', weightDash: 'ひとつまみ', weightTrace: '微量',
    cutoutDropped: '見送り', cutoutKept: '採用', punchAction: '枠の外へ',
    applauseSolo: 'SOLO', applauseDiff: '意味のずれ', applauseEcho: '繰り返し', applauseFresh: '独自の視点', applauseDefence: '別の見方', applauseUser: 'あなた', applauseAi: 'AI',
    creditsPlay: '順に点灯', creditsReset: '戻す',
    dominoPush: '倒す', dominoReset: '立て直す',
    volvelleMisread: 'AIの誤解',
    echoFrom: '以前', echoTo: 'その後', echoSeam: '再利用', echoClaim: '引き取り票',
    poemSource: '公開引用から抜粋', poemReveal: '元文を見る', poemFold: '詩だけ',
    wxKicker: '協働天気図', wxHigh: '高気圧', wxLow: '低気圧', wxFront: '寒冷前線', wxRain: '雨域', wxClear: '晴れ間',
    plAll: 'すべて', plDone: '達成', plShift: '変更', plHold: '保留', plOpen: '続報なし', plFrom: '当初', plTo: 'その後',
    mxDim: '軸', mxPicked: '選択', mxEmpty: '記録なし', mxHint: 'セルを押して引用を表示',
    evClaims: '観察', evSources: '確認できる出典', evOne: '出典 1 件', evMulti: '出典 {n} 件',
    cdUnit: '回開始', cdNote: '時間帯の手がかりであり、健康判断ではありません。', cdNoQuote: 'この時間帯の引用はありません',
    palVer: '版', palBase: '初版', palDiff: '前版との差', palExpand: 'すべて展開', palFold: '重ねて見る',
    mnAlt: '別の読み方',
  },
  ko: {
    pendingTail: '이후 기록 없음',
    allergen: '알레르기 주의',
    weightMain: '주원료', weightSub: '부원료', weightDash: '약간', weightTrace: '소량',
    cutoutDropped: '제외됨', cutoutKept: '남김', punchAction: '틀 밖으로',
    applauseSolo: 'SOLO', applauseDiff: '의미 어긋남', applauseEcho: '반복', applauseFresh: '독립 판단', applauseDefence: '변론 한마디', applauseUser: '당신', applauseAi: 'AI',
    creditsPlay: '순서대로 보기', creditsReset: '초기화',
    dominoPush: '밀기', dominoReset: '세우기',
    volvelleMisread: 'AI의 오해',
    echoFrom: '이전', echoTo: '이후', echoSeam: '재사용됨', echoClaim: '인수증',
    poemSource: '공개 원문 발췌', poemReveal: '원문 보기', poemFold: '시만 보기',
    wxKicker: '협업 일기도', wxHigh: '고기압', wxLow: '저기압', wxFront: '한랭전선', wxRain: '비 구역', wxClear: '맑아짐',
    plAll: '전체', plDone: '이행됨', plShift: '변경됨', plHold: '보류', plOpen: '후속 없음', plFrom: '이전', plTo: '이후',
    mxDim: '기준', mxPicked: '선택됨', mxEmpty: '기록 없음', mxHint: '칸을 눌러 원문 확인',
    evClaims: '관찰', evSources: '확인 가능한 출처', evOne: '출처 1건', evMulti: '출처 {n}건',
    cdUnit: '회 시작', cdNote: '시간대 단서일 뿐 건강 판단이 아닙니다.', cdNoQuote: '이 시간대의 인용문이 없습니다',
    palVer: '판', palBase: '초판', palDiff: '이전 판 대비', palExpand: '모두 펼치기', palFold: '겹쳐 보기',
    mnAlt: '다른 해석',
  },
  es: {
    pendingTail: 'Sin registro posterior',
    allergen: 'Alérgenos',
    weightMain: 'Base', weightSub: 'Secundario', weightDash: 'Toque', weightTrace: 'Traza',
    cutoutDropped: 'Descartado', cutoutKept: 'Se queda', punchAction: 'Fuera de marco',
    applauseSolo: 'SOLO', applauseDiff: 'Desfase', applauseEcho: 'Eco', applauseFresh: 'Aporte propio', applauseDefence: 'En su defensa', applauseUser: 'Dijiste', applauseAi: 'IA dijo',
    creditsPlay: 'Iluminar', creditsReset: 'Reiniciar',
    dominoPush: 'Empujar', dominoReset: 'Levantar',
    volvelleMisread: 'IA entendió',
    echoFrom: 'Antes', echoTo: 'Después', echoSeam: 'Reutilizado', echoClaim: 'Resguardo',
    poemSource: 'Extracto de citas públicas', poemReveal: 'Originales', poemFold: 'Solo poema',
    wxKicker: 'Carta sinóptica', wxHigh: 'Alta', wxLow: 'Baja', wxFront: 'Frente', wxRain: 'Lluvia', wxClear: 'Despeja',
    plAll: 'Todo', plDone: 'Cumplido', plShift: 'Cambiado', plHold: 'En pausa', plOpen: 'Sin seguimiento', plFrom: 'Antes', plTo: 'Después',
    mxDim: 'Criterio', mxPicked: 'Elegido', mxEmpty: 'Sin registro', mxHint: 'Pulsa una celda para ver la cita',
    evClaims: 'Observaciones', evSources: 'Fuentes verificables', evOne: '1 fuente', evMulti: '{n} fuentes',
    cdUnit: 'inicios', cdNote: 'Solo pista horaria; no es una lectura de salud.', cdNoQuote: 'Sin cita para esta hora',
    palVer: 'Versión', palBase: 'Inicial', palDiff: 'vs. anterior', palExpand: 'Ver todo', palFold: 'Por capas',
    mnAlt: 'Otra lectura',
  },
  fr: {
    pendingTail: 'Pas de suite enregistrée',
    allergen: 'Allergènes',
    weightMain: 'Base', weightSub: 'Secondaire', weightDash: 'Pincée', weightTrace: 'Trace',
    cutoutDropped: 'Écarté', cutoutKept: 'Gardé', punchAction: 'Hors cadre',
    applauseSolo: 'SOLO', applauseDiff: 'Décalage', applauseEcho: 'Écho', applauseFresh: 'Apport neuf', applauseDefence: 'À décharge', applauseUser: 'Vous', applauseAi: 'IA',
    creditsPlay: 'Éclairer', creditsReset: 'Réinitialiser',
    dominoPush: 'Pousser', dominoReset: 'Relever',
    volvelleMisread: 'IA a cru',
    echoFrom: 'Avant', echoTo: 'Ensuite', echoSeam: 'Réutilisé', echoClaim: 'Récépissé',
    poemSource: 'Extrait de citations publiques', poemReveal: 'Originaux', poemFold: 'Poème seul',
    wxKicker: 'Carte météo', wxHigh: 'Anticyclone', wxLow: 'Dépression', wxFront: 'Front', wxRain: 'Pluie', wxClear: 'Éclaircie',
    plAll: 'Tout', plDone: 'Tenu', plShift: 'Modifié', plHold: 'En pause', plOpen: 'Sans suite', plFrom: 'Avant', plTo: 'Ensuite',
    mxDim: 'Critère', mxPicked: 'Retenu', mxEmpty: 'Non enregistré', mxHint: 'Cliquez une cellule pour la citation',
    evClaims: 'Observations', evSources: 'Sources vérifiables', evOne: '1 source', evMulti: '{n} sources',
    cdUnit: 'départs', cdNote: 'Repère horaire uniquement, sans avis de santé.', cdNoQuote: 'Pas de citation à cette heure',
    palVer: 'Version', palBase: 'Initiale', palDiff: 'vs. précédente', palExpand: 'Tout déplier', palFold: 'En couches',
    mnAlt: 'Autre lecture',
  },
  de: {
    pendingTail: 'Keine Fortsetzung erfasst',
    allergen: 'Allergene',
    weightMain: 'Hauptteil', weightSub: 'Nebenanteil', weightDash: 'Prise', weightTrace: 'Spur',
    cutoutDropped: 'Verworfen', cutoutKept: 'Behalten', punchAction: 'Außerhalb',
    applauseSolo: 'SOLO', applauseDiff: 'Verschiebung', applauseEcho: 'Echo', applauseFresh: 'Eigener Beitrag', applauseDefence: 'Gegenlesart', applauseUser: 'Du', applauseAi: 'KI',
    creditsPlay: 'Beleuchten', creditsReset: 'Zurück',
    dominoPush: 'Anstoßen', dominoReset: 'Aufstellen',
    volvelleMisread: 'KI las es als',
    echoFrom: 'Vorher', echoTo: 'Später', echoSeam: 'Übernommen', echoClaim: 'Abholschein',
    poemSource: 'Aus öffentlichen Zitaten', poemReveal: 'Originale', poemFold: 'Nur Gedicht',
    wxKicker: 'Wetterkarte', wxHigh: 'Hoch', wxLow: 'Tief', wxFront: 'Front', wxRain: 'Regen', wxClear: 'Aufklarung',
    plAll: 'Alle', plDone: 'Erledigt', plShift: 'Geändert', plHold: 'Pausiert', plOpen: 'Offen', plFrom: 'Vorher', plTo: 'Später',
    mxDim: 'Kriterium', mxPicked: 'Gewählt', mxEmpty: 'Nicht erfasst', mxHint: 'Zelle für Zitat anklicken',
    evClaims: 'Beobachtungen', evSources: 'Prüfbare Quellen', evOne: '1 Quelle', evMulti: '{n} Quellen',
    cdUnit: 'Starts', cdNote: 'Nur Zeithinweis, keine Gesundheitsaussage.', cdNoQuote: 'Kein Zitat für diese Stunde',
    palVer: 'Fassung', palBase: 'Erstfassung', palDiff: 'vs. vorher', palExpand: 'Alle zeigen', palFold: 'Überlagert',
    mnAlt: 'Andere Lesart',
  },
  ru: {
    pendingTail: 'Дальше записей нет',
    allergen: 'Аллергены',
    weightMain: 'Основа', weightSub: 'Доп.', weightDash: 'Щепотка', weightTrace: 'След',
    cutoutDropped: 'Отброшено', cutoutKept: 'Оставлено', punchAction: 'Вне вариантов',
    applauseSolo: 'SOLO', applauseDiff: 'Сдвиг смысла', applauseEcho: 'Эхо', applauseFresh: 'Своя мысль', applauseDefence: 'В защиту', applauseUser: 'Вы', applauseAi: 'ИИ',
    creditsPlay: 'Подсветить', creditsReset: 'Сброс',
    dominoPush: 'Толкнуть', dominoReset: 'Поставить',
    volvelleMisread: 'ИИ понял как',
    echoFrom: 'Раньше', echoTo: 'Позже', echoSeam: 'Пригодилось', echoClaim: 'Квитанция',
    poemSource: 'Из публичных цитат', poemReveal: 'Оригиналы', poemFold: 'Только стих',
    wxKicker: 'Синопт. карта', wxHigh: 'Антициклон', wxLow: 'Циклон', wxFront: 'Фронт', wxRain: 'Дождь', wxClear: 'Прояснение',
    plAll: 'Все', plDone: 'Выполнено', plShift: 'Изменено', plHold: 'На паузе', plOpen: 'Без продолжения', plFrom: 'Раньше', plTo: 'Позже',
    mxDim: 'Критерий', mxPicked: 'Выбрано', mxEmpty: 'Нет записи', mxHint: 'Нажмите на ячейку для цитаты',
    evClaims: 'Наблюдения', evSources: 'Проверяемые источники', evOne: '1 источник', evMulti: 'Источников: {n}',
    cdUnit: 'запусков', cdNote: 'Только подсказка по времени, не оценка здоровья.', cdNoQuote: 'Нет цитаты для этого часа',
    palVer: 'Версия', palBase: 'Черновик', palDiff: 'к прошлой', palExpand: 'Показать все', palFold: 'Слоями',
    mnAlt: 'Иное прочтение',
  },
  pt: {
    pendingTail: 'Sem registro posterior',
    allergen: 'Alérgenos',
    weightMain: 'Base', weightSub: 'Secundário', weightDash: 'Pitada', weightTrace: 'Traço',
    cutoutDropped: 'Descartado', cutoutKept: 'Mantido', punchAction: 'Fora das opções',
    applauseSolo: 'SOLO', applauseDiff: 'Desvio', applauseEcho: 'Eco', applauseFresh: 'Novo sinal', applauseDefence: 'Em defesa', applauseUser: 'Você', applauseAi: 'IA',
    creditsPlay: 'Destacar', creditsReset: 'Reiniciar',
    dominoPush: 'Empurrar', dominoReset: 'Erguer',
    volvelleMisread: 'IA entendeu',
    echoFrom: 'Antes', echoTo: 'Depois', echoSeam: 'Reusado', echoClaim: 'Recibo',
    poemSource: 'Trechos de citações públicas', poemReveal: 'Originais', poemFold: 'Só poema',
    wxKicker: 'Carta sinótica', wxHigh: 'Alta', wxLow: 'Baixa', wxFront: 'Frente', wxRain: 'Chuva', wxClear: 'Melhora',
    plAll: 'Tudo', plDone: 'Feito', plShift: 'Mudou', plHold: 'Em espera', plOpen: 'Sem retorno', plFrom: 'Antes', plTo: 'Depois',
    mxDim: 'Critério', mxPicked: 'Escolhido', mxEmpty: 'Sem registro', mxHint: 'Toque na célula para ver a citação',
    evClaims: 'Observações', evSources: 'Fontes verificáveis', evOne: '1 fonte', evMulti: '{n} fontes',
    cdUnit: 'inícios', cdNote: 'Apenas pista de horário, não inferência de saúde.', cdNoQuote: 'Sem citação para esta hora',
    palVer: 'Versão', palBase: 'Inicial', palDiff: 'vs. anterior', palExpand: 'Expandir', palFold: 'Em camadas',
    mnAlt: 'Outra leitura',
  },
};

export function artifactLabels(lang = 'zh') {
  return ARTIFACT_LABELS[normalizeLangCode(lang)] || ARTIFACT_LABELS.en;
}

export function pickFreeLayout(seed = '') {
  if (!seed) return FREE_LAYOUTS[Math.floor(Math.random() * FREE_LAYOUTS.length)];
  let hash = 0;
  for (const ch of String(seed)) hash = ((hash * 31) + ch.charCodeAt(0)) >>> 0;
  return FREE_LAYOUTS[hash % FREE_LAYOUTS.length];
}

const SUPPORTED_LANGS = ['zh', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'ru', 'pt'];

export function normalizeLangCode(lang = 'zh') {
  const code = String(lang || 'zh').slice(0, 2).toLowerCase();
  return SUPPORTED_LANGS.includes(code) ? code : 'en';
}

export function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const AI_ATTRIBUTION = {
  zh: '由你选用的 AI 生成',
  en: 'Generated by the AI you chose',
  ja: '選択した AI によって生成',
  ko: '선택한 AI가 생성함',
  es: 'Generado por la IA que elegiste',
  fr: 'Généré par l’IA que vous avez choisie',
  de: 'Erstellt von der von dir gewählten KI',
  ru: 'Создано выбранным вами ИИ',
  pt: 'Gerado pela IA que você escolheu',
};

export function aiAttributionText(lang = 'zh') {
  return AI_ATTRIBUTION[normalizeLangCode(lang)] || AI_ATTRIBUTION.en;
}

const FREE_TAB_LABELS = {
  zh: { tab: '自由复盘', sub: '由你选用的 AI 自由书写的回顾', cardHeading: '这一段里的你', empty: '本次复盘未包含自由复盘。', toggleSetting: '启用 AI 自由复盘', settingSub: '默认开启。生成一页「直白搭档」万花筒自由复盘，与常规四域并排。', privacyTitle: '隐私与内容说明', privacyLine1: '基于本期脱敏记录生成；可能包含短原话及对状态、情绪或健康的猜测（均标明为猜测；健康内容标注「非医疗诊断」，请以医生诊断为准）。', privacyLine2: '为了保留真实的品味与语气，卡片中可能会出现对话里的短原话；外发前请顺手核对是否含不想公开的细节。', privacyLine3: '关闭或生成失败时不会留空页，也不影响常规报告。', exportNote: '自由复盘可能引用脱敏短原话或包含状态/情绪/健康猜测，外发前请顺手核对隐私内容。', summaryShow: '查看详细总评 ↓', summaryHide: '收起详细总评 ↑', tasteKicker: '这一段里的你 · 先说底色', tasteHeading: '品味、喜好和怎么拍板', filterAll: '全部', filterVisual: '图解与互动', filterQuote: '原话与反差', filterSharp: '直白短评', includeCardPrefix: '自由复盘',
    spKicker: 'AI 小传 · 当期执笔', spHeading: '我眼中的自己', spInspiredBy: '本期灵感', spMsgUser: '写给未来的你', spMsgNextAi: '写给下一位 AI', spMsgBoth: '留给以后的留言', spMsgNote: '仅作当期作品保存，由你决定是否转交。', spCopy: '复制留言', spCopied: '已复制', spIdentityTitle: 'AI 落款', spModel: '模型', spModelId: '原始 ID', spVersion: '版本', spProvider: '提供方', spHost: '宿主', spDate: '日期', spBasis: '来源', spBasisResponse: '实际返回', spBasisHost: '宿主所选', spBasisPlatform: '仅知平台', spBasisUnknown: '未确认', spRole: '执笔角色', spRoleCollab: '共同参与者', spRoleReviewer: '仅负责复盘', spRoleUnknown: '未确认', spParticipants: '历史参与者', spIdentityHidden: '已按当前分享设置隐藏模型身份', memoKicker: '便笺 · 留给你几句话', memoHeading: '一件想单独说起的小事', memoMoment: '当时的瞬间' },
  en: { tab: 'Free reflection', sub: 'Written freely by the AI you chose', cardHeading: 'Snapshot from this period', empty: 'No free reflection was included in this review.', toggleSetting: 'Enable AI free reflection', settingSub: 'On by default. Adds a candid kaleidoscope page alongside the regular four domains.', privacyTitle: 'Privacy & content note', privacyLine1: 'Generated from this period’s redacted records. May include short quotes and guesses about mood or health (marked as guesses; health notes carry a non-medical-advice badge—rely on a clinician’s diagnosis).', privacyLine2: 'Short quotes from conversations may appear to keep voice and taste concrete. Check before sharing publicly.', privacyLine3: 'Turning this off or a generation error never leaves a blank tab or blocks the regular report.', exportNote: 'Free reflection may quote short lines or include mood/health guesses. Review before sharing.', summaryShow: 'Read full overview ↓', summaryHide: 'Hide overview ↑', tasteKicker: 'From this period · Baseline', tasteHeading: 'Taste, preferences, and how you decide', filterAll: 'All', filterVisual: 'Diagrams & interactive', filterQuote: 'Quotes & twists', filterSharp: 'Candid notes', includeCardPrefix: 'Free reflection',
    spKicker: 'AI sketch · This writer', spHeading: 'How I see myself here', spInspiredBy: 'Prompts drawn', spMsgUser: 'A note for future you', spMsgNextAi: 'A note for the next AI', spMsgBoth: 'A note for later', spMsgNote: 'Saved as part of this issue; you decide whether to pass it on.', spCopy: 'Copy note', spCopied: 'Copied', spIdentityTitle: 'AI signature', spModel: 'Model', spModelId: 'Raw ID', spVersion: 'Version', spProvider: 'Provider', spHost: 'Host', spDate: 'Date', spBasis: 'Source', spBasisResponse: 'Returned by call', spBasisHost: 'Host selected', spBasisPlatform: 'Platform only', spBasisUnknown: 'Unverified', spRole: 'Role', spRoleCollab: 'Collaborator', spRoleReviewer: 'Reviewer only', spRoleUnknown: 'Unverified', spParticipants: 'Recorded participants', spIdentityHidden: 'Model identity hidden by share setting', memoKicker: 'Memo · A quick note to you', memoHeading: 'One small thing worth mentioning', memoMoment: 'That moment' },
  ja: { tab: '自由振り返り', sub: '選択した AI による自由記述の振り返り', cardHeading: 'この期間のあなた', empty: '今回の振り返りには自由振り返りが含まれていません。', toggleSetting: 'AI 自由振り返りを有効にする', settingSub: '既定でオン。通常の4領域と並べて率直なカレイドスコープ形式の1ページを生成します。', privacyTitle: 'プライバシーと内容について', privacyLine1: '匿名化済みの記録をもとに生成され、短い引用や状態・気分・健康に関する推測を含む場合があります（推測と明記し、健康内容は「非医療診断」表示）。', privacyLine2: '味や口調を残すため会話の短い引用が入る場合があります。公開前に内容を確認してください。', privacyLine3: 'オフまたは生成失敗時も空ページは残らず、通常レポートに影響しません。', exportNote: '短い引用や状態・健康に関する推測が含まれる場合があります。公開前にご確認ください。', summaryShow: '詳細総評を見る ↓', summaryHide: '詳細総評を閉じる ↑', tasteKicker: 'この期間のあなた · 輪郭', tasteHeading: '好み・美意識・決め方の癖', filterAll: 'すべて', filterVisual: '図解と操作', filterQuote: '引用と対比', filterSharp: '率直メモ', includeCardPrefix: '自由振り返り',
    spKicker: 'AI 小伝 · 今回の執筆', spHeading: 'わたしが見た自分', spInspiredBy: '今回のお題', spMsgUser: '未来のあなたへ', spMsgNextAi: '次の AI へ', spMsgBoth: 'あとで読むための伝言', spMsgNote: 'この号の作品として保存されます。引き継ぐかはあなたが決められます。', spCopy: '伝言をコピー', spCopied: 'コピーしました', spIdentityTitle: 'AI 落款', spModel: 'モデル', spModelId: '元 ID', spVersion: '版', spProvider: '提供元', spHost: 'ホスト', spDate: '日付', spBasis: '根拠', spBasisResponse: '実応答', spBasisHost: 'ホスト選択', spBasisPlatform: 'プラットフォームのみ', spBasisUnknown: '未確認', spRole: '立場', spRoleCollab: '共同参加者', spRoleReviewer: '振り返り担当のみ', spRoleUnknown: '未確認', spParticipants: '記録された参加者', spIdentityHidden: '共有設定によりモデル情報を非表示にしました', memoKicker: 'メモ · あなたへのひとこと', memoHeading: 'ひとつだけ話しておきたいこと', memoMoment: 'その場面' },
  ko: { tab: '자유 복기', sub: '선택한 AI가 자유롭게 쓴 회고', cardHeading: '이 시기의 단면', empty: '이번 복기에는 자유 복기가 포함되지 않았습니다.', toggleSetting: 'AI 자유 복기 사용', settingSub: '기본으로 켜짐. 일반 4개 영역 옆에 직설적인 만화경 페이지를 함께 생성합니다.', privacyTitle: '개인정보 및 내용 안내', privacyLine1: '비식별 기록을 바탕으로 생성되며 짧은 인용이나 상태·감정·건강 추측이 포함될 수 있습니다(추측임을 명시하고 건강 내용은 「비의료 진단」 배지 표시).', privacyLine2: '취향과 말투를 살리기 위해 대화의 짧은 인용이 포함될 수 있습니다. 외부 공유 전에 확인해 주세요.', privacyLine3: '끄거나 생성에 실패해도 빈 페이지가 남지 않고 일반 보고서에는 영향이 없습니다.', exportNote: '짧은 인용이나 상태·건강 추측이 포함될 수 있습니다. 공유 전에 확인해 주세요.', summaryShow: '상세 총평 보기 ↓', summaryHide: '상세 총평 접기 ↑', tasteKicker: '이 시기의 단면 · 바탕', tasteHeading: '취향, 선호, 그리고 결정 방식', filterAll: '전체', filterVisual: '도해와 상호작용', filterQuote: '원문과 대비', filterSharp: '직설 메모', includeCardPrefix: '자유 복기',
    spKicker: 'AI 소전 · 이번 필자', spHeading: '내가 보는 나', spInspiredBy: '뽑은 영감', spMsgUser: '미래의 당신에게', spMsgNextAi: '다음 AI에게', spMsgBoth: '훗날을 위한 메모', spMsgNote: '이 호의 작품으로 보관됩니다. 전달 여부는 당신이 정합니다.', spCopy: '메모 복사', spCopied: '복사됨', spIdentityTitle: 'AI 서명', spModel: '모델', spModelId: '원본 ID', spVersion: '버전', spProvider: '제공사', spHost: '호스트', spDate: '날짜', spBasis: '출처', spBasisResponse: '응답 반환', spBasisHost: '호스트 선택', spBasisPlatform: '플랫폼만 확인', spBasisUnknown: '미확인', spRole: '역할', spRoleCollab: '공동 참여자', spRoleReviewer: '복기 전담', spRoleUnknown: '미확인', spParticipants: '기록된 참여자', spIdentityHidden: '공유 설정에 따라 모델 정보가 숨겨졌습니다', memoKicker: '쪽지 · 건네는 몇 줄', memoHeading: '따로 말하고 싶은 작은 순간', memoMoment: '그 순간' },
  es: { tab: 'Reflexión libre', sub: 'Escrita libremente por la IA que elegiste', cardHeading: 'Instantánea de este período', empty: 'Esta revisión no incluye reflexión libre.', toggleSetting: 'Activar reflexión libre con IA', settingSub: 'Activada por defecto. Añade una página kaleidoscopio directa junto a los cuatro dominios.', privacyTitle: 'Privacidad y contenido', privacyLine1: 'Se genera desde registros anonimizados y puede incluir citas breves o conjeturas sobre ánimo o salud (marcadas como suposiciones y con aviso de no diagnóstico médico).', privacyLine2: 'Pueden aparecer citas breves de chats para conservar tu tono y criterio. Revisa antes de compartir.', privacyLine3: 'Desactivarla o un fallo nunca deja una página vacía ni bloquea el informe normal.', exportNote: 'Puede incluir citas breves o conjeturas de ánimo/salud. Revisa antes de compartir.', summaryShow: 'Ver resumen completo ↓', summaryHide: 'Ocultar resumen ↑', tasteKicker: 'De este período · Base', tasteHeading: 'Gusto, preferencias y cómo decides', filterAll: 'Todo', filterVisual: 'Diagramas', filterQuote: 'Citas y giros', filterSharp: 'Notas directas', includeCardPrefix: 'Reflexión libre',
    spKicker: 'Semblanza IA · Autor', spHeading: 'Cómo me veo aquí', spInspiredBy: 'Pistas', spMsgUser: 'Para ti en el futuro', spMsgNextAi: 'Para la próxima IA', spMsgBoth: 'Nota para más adelante', spMsgNote: 'Guardada como parte de esta entrega; tú decides si la pasas.', spCopy: 'Copiar nota', spCopied: 'Copiado', spIdentityTitle: 'Firma de la IA', spModel: 'Modelo', spModelId: 'ID original', spVersion: 'Versión', spProvider: 'Proveedor', spHost: 'Anfitrión', spDate: 'Fecha', spBasis: 'Fuente', spBasisResponse: 'Devuelto en llamada', spBasisHost: 'Elegido en anfitrión', spBasisPlatform: 'Solo plataforma', spBasisUnknown: 'Sin confirmar', spRole: 'Rol', spRoleCollab: 'Colaborador', spRoleReviewer: 'Solo revisor', spRoleUnknown: 'Sin confirmar', spParticipants: 'Participantes', spIdentityHidden: 'Identidad del modelo ocultada al compartir', memoKicker: 'Nota breve · Para ti', memoHeading: 'Un pequeño momento aparte', memoMoment: 'Ese momento' },
  fr: { tab: 'Réflexion libre', sub: 'Rédigée librement par l’IA que vous avez choisie', cardHeading: 'Instantané de cette période', empty: 'Ce bilan ne contient pas de réflexion libre.', toggleSetting: 'Activer la réflexion libre IA', settingSub: 'Activée par défaut. Ajoute une page kaléidoscope directe aux côtés des quatre domaines.', privacyTitle: 'Confidentialité et contenu', privacyLine1: 'Générée à partir de journaux anonymisés ; peut inclure de courtes citations ou des hypothèses sur l’humeur ou la santé (indiquées comme telles, avec mention non médicale).', privacyLine2: 'De brèves citations peuvent apparaître pour garder votre ton concret. Vérifiez avant de partager.', privacyLine3: 'Désactiver cette option ou une erreur ne laisse jamais de page vide ni ne bloque le rapport.', exportNote: 'Peut citer de courts passages ou des hypothèses d’humeur/santé. Vérifiez avant de publier.', summaryShow: 'Voir la synthèse complète ↓', summaryHide: 'Masquer la synthèse ↑', tasteKicker: 'Cette période · Socle', tasteHeading: 'Goût, préférences et prise de décision', filterAll: 'Tout', filterVisual: 'Schémas', filterQuote: 'Citations', filterSharp: 'Notes directes', includeCardPrefix: 'Réflexion libre',
    spKicker: 'Notice IA · Auteur', spHeading: 'Comment je me vois', spInspiredBy: 'Pistes tirées', spMsgUser: 'Pour vous plus tard', spMsgNextAi: 'Pour la prochaine IA', spMsgBoth: 'Mot pour la suite', spMsgNote: 'Conservé dans ce numéro ; libre à vous de le transmettre.', spCopy: 'Copier le mot', spCopied: 'Copié', spIdentityTitle: 'Signature IA', spModel: 'Modèle', spModelId: 'ID brut', spVersion: 'Version', spProvider: 'Fournisseur', spHost: 'Hôte', spDate: 'Date', spBasis: 'Source', spBasisResponse: 'Renvoyé par l’appel', spBasisHost: 'Choisi par l’hôte', spBasisPlatform: 'Plateforme seule', spBasisUnknown: 'Non vérifié', spRole: 'Rôle', spRoleCollab: 'Collaborateur', spRoleReviewer: 'Relecteur seul', spRoleUnknown: 'Non vérifié', spParticipants: 'Participants', spIdentityHidden: 'Identité du modèle masquée par le partage', memoKicker: 'Mémo · Quelques lignes', memoHeading: 'Un petit détail à part', memoMoment: 'Ce moment' },
  de: { tab: 'Freier Rückblick', sub: 'Frei verfasst von der von dir gewählten KI', cardHeading: 'Momentaufnahme dieser Zeit', empty: 'Dieser Rückblick enthält keinen freien Rückblick.', toggleSetting: 'KI-Freirückblick aktivieren', settingSub: 'Standardmäßig an. Ergänzt die vier Bereiche um eine direkte Kaleidoskop-Seite.', privacyTitle: 'Datenschutz & Inhalt', privacyLine1: 'Aus bereinigten Einträgen erstellt; kann kurze Zitate sowie Vermutungen zu Stimmung oder Gesundheit enthalten (als Vermutung markiert, mit Hinweis „Keine medizinische Diagnose“).', privacyLine2: 'Kurze Zitate können für konkreten Ton enthalten sein. Vor dem öffentlichen Teilen kurz prüfen.', privacyLine3: 'Ausschalten oder Fehler erzeugen nie leere Seiten und blockieren den regulären Bericht nicht.', exportNote: 'Kann kurze Zitate oder Stimmungs-/Gesundheitsvermutungen enthalten. Vor dem Teilen prüfen.', summaryShow: 'Volle Übersicht ↓', summaryHide: 'Übersicht ausblenden ↑', tasteKicker: 'Dieser Zeitraum · Grundton', tasteHeading: 'Geschmack, Vorlieben & Entscheidungen', filterAll: 'Alle', filterVisual: 'Diagramme', filterQuote: 'Zitate & Brüche', filterSharp: 'Klartext-Notizen', includeCardPrefix: 'Freier Rückblick',
    spKicker: 'KI-Skizze · Verfasser', spHeading: 'Wie ich mich hier sehe', spInspiredBy: 'Impulse', spMsgUser: 'An dich später', spMsgNextAi: 'An die nächste KI', spMsgBoth: 'Notiz für später', spMsgNote: 'Teil dieser Ausgabe; du entscheidest über die Weitergabe.', spCopy: 'Notiz kopieren', spCopied: 'Kopiert', spIdentityTitle: 'KI-Signatur', spModel: 'Modell', spModelId: 'Roh-ID', spVersion: 'Version', spProvider: 'Anbieter', spHost: 'Host', spDate: 'Datum', spBasis: 'Quelle', spBasisResponse: 'Aus Antwort', spBasisHost: 'Im Host gewählt', spBasisPlatform: 'Nur Plattform', spBasisUnknown: 'Ungeklärt', spRole: 'Rolle', spRoleCollab: 'Mitwirkend', spRoleReviewer: 'Nur Rückblick', spRoleUnknown: 'Ungeklärt', spParticipants: 'Beteiligte', spIdentityHidden: 'Modellidentität beim Teilen ausgeblendet', memoKicker: 'Notiz · Kurz für dich', memoHeading: 'Ein kleiner Moment dazwischen', memoMoment: 'Dieser Moment' },
  ru: { tab: 'Свободный разбор', sub: 'Свободный текст, созданный выбранным вами ИИ', cardHeading: 'Штрихи этого периода', empty: 'В этом разборе нет свободного раздела.', toggleSetting: 'Включить свободный разбор ИИ', settingSub: 'Включено по умолчанию. Добавляет страницу-калейдоскоп рядом с основными четырьмя разделами.', privacyTitle: 'Приватность и содержание', privacyLine1: 'Создаётся из очищенных записей; может содержать короткие цитаты и предположения о настроении или здоровье (помечены как догадки, со значком «Не меддиагноз»).', privacyLine2: 'Короткие цитаты сохраняют живой тон. Перед публикацией проверьте, нет ли лишних деталей.', privacyLine3: 'Отключение или ошибка не оставляют пустую страницу и не мешают основному отчёту.', exportNote: 'Возможны короткие цитаты и предположения о настроении/здоровье. Проверьте перед публикацией.', summaryShow: 'Полный обзор ↓', summaryHide: 'Скрыть обзор ↑', tasteKicker: 'Этот период · Основа', tasteHeading: 'Вкус, предпочтения и решения', filterAll: 'Все', filterVisual: 'Схемы', filterQuote: 'Цитаты и контрасты', filterSharp: 'Прямые заметки', includeCardPrefix: 'Свободный разбор',
    spKicker: 'Очерк ИИ · Автор', spHeading: 'Как я вижу себя здесь', spInspiredBy: 'Темы-подсказки', spMsgUser: 'Тебе в будущем', spMsgNextAi: 'Следующему ИИ', spMsgBoth: 'Записка на потом', spMsgNote: 'Хранится как часть выпуска; передавать ли дальше — решаете вы.', spCopy: 'Скопировать', spCopied: 'Скопировано', spIdentityTitle: 'Подпись ИИ', spModel: 'Модель', spModelId: 'Исходный ID', spVersion: 'Версия', spProvider: 'Провайдер', spHost: 'Хост', spDate: 'Дата', spBasis: 'Источник', spBasisResponse: 'Из ответа', spBasisHost: 'Выбрано в хосте', spBasisPlatform: 'Только платформа', spBasisUnknown: 'Не подтверждено', spRole: 'Роль', spRoleCollab: 'Участник', spRoleReviewer: 'Только разбор', spRoleUnknown: 'Не подтверждено', spParticipants: 'Участники', spIdentityHidden: 'Идентичность модели скрыта настройкой', memoKicker: 'Записка · Пара строк', memoHeading: 'Небольшой момент отдельно', memoMoment: 'Тот момент' },
  pt: { tab: 'Reflexão livre', sub: 'Escrita livremente pela IA que você escolheu', cardHeading: 'Retrato deste período', empty: 'Esta revisão não inclui reflexão livre.', toggleSetting: 'Ativar reflexão livre por IA', settingSub: 'Ativada por padrão. Adiciona uma página caleidoscópio direta ao lado dos quatro domínios.', privacyTitle: 'Privacidade e conteúdo', privacyLine1: 'Gerada a partir de registros anonimizados; pode conter citações curtas e suposições sobre humor ou saúde (marcadas como suposições, com selo de não diagnóstico médico).', privacyLine2: 'Citações curtas podem aparecer para preservar seu tom. Revise antes de compartilhar.', privacyLine3: 'Desativar ou falhar nunca deixa página em branco nem bloqueia o relatório regular.', exportNote: 'Pode citar trechos curtos ou suposições de humor/saúde. Revise antes de publicar.', summaryShow: 'Ver resumo completo ↓', summaryHide: 'Ocultar resumo ↑', tasteKicker: 'Deste período · Base', tasteHeading: 'Gosto, preferências e como decide', filterAll: 'Tudo', filterVisual: 'Diagramas', filterQuote: 'Citações e viradas', filterSharp: 'Notas diretas', includeCardPrefix: 'Reflexão livre',
    spKicker: 'Perfil IA · Autor', spHeading: 'Como me vejo aqui', spInspiredBy: 'Ideias sorteadas', spMsgUser: 'Para você no futuro', spMsgNextAi: 'Para a próxima IA', spMsgBoth: 'Recado para depois', spMsgNote: 'Guardado nesta edição; você decide se repassa.', spCopy: 'Copiar recado', spCopied: 'Copiado', spIdentityTitle: 'Assinatura IA', spModel: 'Modelo', spModelId: 'ID bruto', spVersion: 'Versão', spProvider: 'Provedor', spHost: 'Host', spDate: 'Data', spBasis: 'Fonte', spBasisResponse: 'Retornado', spBasisHost: 'Escolhido no host', spBasisPlatform: 'Só plataforma', spBasisUnknown: 'Não verificado', spRole: 'Papel', spRoleCollab: 'Colaborador', spRoleReviewer: 'Só revisor', spRoleUnknown: 'Não verificado', spParticipants: 'Participantes', spIdentityHidden: 'Identidade do modelo ocultada no compartilhamento', memoKicker: 'Bilhete · Algumas linhas', memoHeading: 'Um pequeno detalhe à parte', memoMoment: 'Esse momento' },
};

export function freeReviewLabels(lang = 'zh') {
  return FREE_TAB_LABELS[normalizeLangCode(lang)] || FREE_TAB_LABELS.en;
}

const MONTHS = {
  en: ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  fr: ['', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  de: ['', 'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  ru: ['', 'январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
  pt: ['', 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
};

// 按指定时区将时间格式化为 YYYY-MM-DD，避免跨年和跨时区漂移。
export function formatDateInTimeZone(input, timeZone = '') {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return '';
  const opts = { year: 'numeric', month: '2-digit', day: '2-digit' };
  if (timeZone) opts.timeZone = timeZone;
  try {
    const parts = new Intl.DateTimeFormat('en-US', opts).formatToParts(date);
    const get = type => parts.find(p => p.type === type)?.value || '';
    const y = get('year'), m = get('month'), d = get('day');
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // 非法或未知 timeZone 时回退本地时区
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function yearInTimeZone(input, timeZone = '') {
  const day = formatDateInTimeZone(input, timeZone);
  const y = Number(day.slice(0, 4));
  return Number.isInteger(y) && y >= 2000 && y <= 2100 ? y : null;
}

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function parseIsoSpan(text) {
  const matches = String(text || '').match(/\d{4}-\d{2}-\d{2}/g) || [];
  if (matches.length >= 2) return { from: matches[0], to: matches[1] };
  if (matches.length === 1) return { from: matches[0], to: matches[0] };
  return null;
}

function detectSingleCalendarMonth(from, to) {
  if (!from || !to) return null;
  const mf = /^(\d{4})-(\d{2})-(\d{2})$/.exec(from);
  const mt = /^(\d{4})-(\d{2})-(\d{2})$/.exec(to);
  if (!mf || !mt) return null;
  const yf = Number(mf[1]), mof = Number(mf[2]), df = Number(mf[3]);
  const yt = Number(mt[1]), mot = Number(mt[2]), dt = Number(mt[3]);
  if (yf === yt && mof === mot && df === 1 && dt === daysInMonth(yf, mof)) {
    return { year: yf, month: mof };
  }
  return null;
}

function formatSubtitleDate(from, to) {
  const dot = s => String(s || '').replace(/-/g, '.');
  if (from && to && from !== to) return `${dot(from)} – ${dot(to)}`;
  if (from) return dot(from);
  if (to) return dot(to);
  return '';
}

/**
 * 确定性地生成封面标题（「我和 AI 的……」）、副标题实际日期（按生成时区，重导旧报告不改）和页脚年份。
 */
export function buildCoverMeta(review, lang = 'zh', { now = null, timeZone = '' } = {}) {
  const code = normalizeLangCode(lang || review?.lang || review?.meta?.lang || 'zh');
  const meta = review?.meta || {};
  const tz = typeof meta.timezone === 'string' && meta.timezone.trim()
    ? meta.timezone.trim()
    : (timeZone || 'UTC');

  // 1. 优先复用首次生成时已固化的日期，确保重导旧报告绝不改日期
  let fromDay = '';
  let toDay = '';
  let subtitleDate = typeof meta.coverDate === 'string' && meta.coverDate.trim() ? meta.coverDate.trim() : '';

  const rangeStr = typeof review?.range === 'string' && review.range.trim()
    ? review.range.trim()
    : (typeof meta.range === 'string' && meta.range.trim() ? meta.range.trim() : (meta.rangeLabel || ''));

  const parsedSpan = parseIsoSpan(rangeStr);
  if (parsedSpan) {
    fromDay = parsedSpan.from;
    toDay = parsedSpan.to;
  } else if (meta.rangeBounds && Number.isFinite(meta.rangeBounds.until)) {
    const sinceMs = Number(meta.rangeBounds.since);
    fromDay = sinceMs > 0
      ? formatDateInTimeZone(sinceMs, tz)
      : (meta.stats?.earliest || formatDateInTimeZone(meta.rangeBounds.until, tz));
    toDay = formatDateInTimeZone(meta.rangeBounds.until, tz);
  } else if (review?.date || meta.createdAt) {
    const d = typeof meta.createdDateLocal === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(meta.createdDateLocal)
      ? meta.createdDateLocal
      : formatDateInTimeZone(review?.date || meta.createdAt, tz);
    fromDay = d;
    toDay = d;
  } else if (now !== null && now !== undefined) {
    const d = formatDateInTimeZone(now, tz);
    fromDay = d;
    toDay = d;
  }

  if (!subtitleDate) {
    subtitleDate = formatSubtitleDate(fromDay, toDay) || rangeStr;
  }

  // 2. 判定范围类型：year | month | days | custom | all
  let kind = String(meta.rangeKind || review?.rangeKind || review?.kind || '').toLowerCase();
  let year = Number.isInteger(meta.year) ? meta.year
    : Number.isInteger(review?.year) ? review.year : null;
  let month = Number.isInteger(meta.month) && meta.month >= 1 && meta.month <= 12 ? meta.month
    : (Number.isInteger(review?.month) && review.month >= 1 && review.month <= 12 ? review.month : null);
  let days = Number.isInteger(meta.days) && meta.days > 0 ? meta.days
    : (Number.isInteger(review?.days) && review.days > 0 ? review.days : null);

  if (!kind) {
    if (/全部|all/i.test(rangeStr)) kind = 'all';
    else if (/(?:^|[^\d])(7|14|30|90|365)\s*天|\b(7|14|30|90|365)\s*days?\b/i.test(rangeStr)) {
      kind = 'days';
      const dm = rangeStr.match(/(?:^|[^\d])(7|14|30|90|365)\s*天|\b(7|14|30|90|365)\s*days?\b/i);
      days = Number(dm?.[1] || dm?.[2]) || days;
    } else if (/^\s*(\d{4})\s*(?:年|年度)?\s*$/.test(rangeStr)) {
      kind = 'year';
      year = Number(rangeStr.match(/(\d{4})/)?.[1]);
    } else if (fromDay && toDay && detectSingleCalendarMonth(fromDay, toDay)) {
      kind = 'month';
    } else if (fromDay && toDay && fromDay.endsWith('-01-01') && (toDay.endsWith('-12-31') || fromDay.slice(0, 4) === toDay.slice(0, 4)) && Number(toDay.slice(5, 7)) >= 3 && !review?.date) {
      // 保留为 custom 除非明确标注 year，避免误判普通跨月范围
      kind = 'custom';
    } else {
      kind = 'custom';
    }
  }

  if (kind === 'custom' && !month) {
    const singleMonth = detectSingleCalendarMonth(fromDay, toDay);
    if (singleMonth) {
      kind = 'month';
      year = year || singleMonth.year;
      month = singleMonth.month;
    }
  }

  if (kind === 'year' && !year) {
    const ym = String(rangeStr).match(/\b(20\d{2})\b/) || String(fromDay).match(/\b(20\d{2})\b/);
    if (ym) year = Number(ym[1]);
  }
  if (kind === 'month' && !month) {
    const mm = fromDay ? Number(fromDay.slice(5, 7)) : null;
    if (mm >= 1 && mm <= 12) month = mm;
  }
  if (kind === 'days' && !days && meta.rangeBounds?.since && meta.rangeBounds?.until) {
    const diff = Math.round((meta.rangeBounds.until - meta.rangeBounds.since) / 86400000);
    if (diff > 0) days = [7, 14, 30, 90, 365].find(d => Math.abs(d - diff) <= 2) || diff;
  }
  if (kind === 'short') kind = days ? 'days' : 'custom';

  // 3. 构造各语言封面主标题（「我和 AI 的……」）
  const title = formatCoverHeadline(code, { kind, year, month, days });

  // 4. 计算页脚年份：年度用所选复盘年，非年度用首次生成时的用户当地年份（重导旧报告不改）
  const createdYear = Number.isInteger(meta.createdYearLocal) && meta.createdYearLocal >= 2000 && meta.createdYearLocal <= 2100
    ? meta.createdYearLocal
    : (typeof meta.createdDateLocal === 'string' && /^\d{4}-/.test(meta.createdDateLocal)
      ? Number(meta.createdDateLocal.slice(0, 4))
      : yearInTimeZone(review?.date || meta.createdAt || meta.rangeBounds?.until || (now ?? Date.now()), tz));
  const footerYear = (kind === 'year' && Number.isInteger(year) && year >= 2000 && year <= 2100)
    ? year
    : (createdYear || new Date().getUTCFullYear());

  return { kind, year, month, days, title, subtitleDate, footerYear, fromDay, toDay };
}

export function formatCoverHeadline(lang = 'zh', { kind = 'custom', year = null, month = null, days = null } = {}) {
  const code = normalizeLangCode(lang);
  const m = Number.isInteger(month) && month >= 1 && month <= 12 ? month : null;
  const y = Number.isInteger(year) && year >= 2000 && year <= 2100 ? year : null;
  const d = Number.isInteger(days) && days > 0 ? days : null;

  if (code === 'zh') {
    if (kind === 'year' && y) return `我和 AI 的 ${y}`;
    if (kind === 'month' && m) return `我和 AI 的 ${m} 月`;
    if (kind === 'days' && d) return `我和 AI 的这 ${d} 天`;
    if (kind === 'all') return '我和 AI 的这些日子';
    return '我和 AI 的这段时间';
  }
  if (code === 'ja') {
    if (kind === 'year' && y) return `わたしと AI の ${y}`;
    if (kind === 'month' && m) return `わたしと AI の ${m} 月`;
    if (kind === 'days' && d) return `わたしと AI のこの ${d} 日間`;
    if (kind === 'all') return 'わたしと AI のこれまでの日々';
    return 'わたしと AI のこの期間';
  }
  if (code === 'ko') {
    if (kind === 'year' && y) return `나와 AI의 ${y}`;
    if (kind === 'month' && m) return `나와 AI의 ${m}월`;
    if (kind === 'days' && d) return `나와 AI의 이 ${d}일`;
    if (kind === 'all') return '나와 AI의 이 나날';
    return '나와 AI의 이 기간';
  }
  if (code === 'es') {
    if (kind === 'year' && y) return `La IA y yo en ${y}`;
    if (kind === 'month' && m) return `La IA y yo en ${MONTHS.es[m]}`;
    if (kind === 'days' && d) return `La IA y yo en estos ${d} días`;
    if (kind === 'all') return 'La IA y yo en todos estos días';
    return 'La IA y yo en este período';
  }
  if (code === 'fr') {
    if (kind === 'year' && y) return `L’IA et moi en ${y}`;
    if (kind === 'month' && m) return `L’IA et moi en ${MONTHS.fr[m]}`;
    if (kind === 'days' && d) return `L’IA et moi sur ces ${d} jours`;
    if (kind === 'all') return 'L’IA et moi au fil de ces jours';
    return 'L’IA et moi sur cette période';
  }
  if (code === 'de') {
    if (kind === 'year' && y) return `KI und ich ${y}`;
    if (kind === 'month' && m) return `KI und ich im ${MONTHS.de[m]}`;
    if (kind === 'days' && d) return `KI und ich in diesen ${d} Tagen`;
    if (kind === 'all') return 'KI und ich in all diesen Tagen';
    return 'KI und ich in dieser Zeit';
  }
  if (code === 'ru') {
    if (kind === 'year' && y) return `Я и ИИ в ${y}`;
    if (kind === 'month' && m) return `Я и ИИ: ${MONTHS.ru[m]}`;
    if (kind === 'days' && d) return `Я и ИИ за эти ${d} дней`;
    if (kind === 'all') return 'Я и ИИ за все эти дни';
    return 'Я и ИИ за этот период';
  }
  if (code === 'pt') {
    if (kind === 'year' && y) return `Eu e a IA em ${y}`;
    if (kind === 'month' && m) return `Eu e a IA em ${MONTHS.pt[m]}`;
    if (kind === 'days' && d) return `Eu e a IA nestes ${d} dias`;
    if (kind === 'all') return 'Eu e a IA ao longo destes dias';
    return 'Eu e a IA neste período';
  }
  // en
  if (kind === 'year' && y) return `Me and AI in ${y}`;
  if (kind === 'month' && m) return `Me and AI in ${MONTHS.en[m]}`;
  if (kind === 'days' && d) return `Me and AI over these ${d} days`;
  if (kind === 'all') return 'Me and AI over these days';
  return 'Me and AI over this period';
}

const PROMO_TEMPLATES = {
  zh: y => `想看使用回顾，可以跟 AI Agent 说：使用 GitHub 上的 melete-skill 复盘我的${y}。`,
  en: y => `Want your own usage review? Tell your AI Agent: Use melete-skill on GitHub to review my ${y}.`,
  ja: y => `自分の利用振り返りを見たいときは、AI エージェントに伝えてみてください：GitHub の melete-skill で私の${y}年を振り返って。`,
  ko: y => `내 사용 회고를 보고 싶다면 AI 에이전트에게 말해 보세요: GitHub의 melete-skill로 나의 ${y}년을 복기해 줘.`,
  es: y => `¿Quieres ver tu propio resumen de uso? Dile a tu agente de IA: Usa melete-skill en GitHub para revisar mi ${y}.`,
  fr: y => `Envie de voir votre propre bilan d’usage ? Dites à votre agent IA : Utilise melete-skill sur GitHub pour faire le bilan de mon ${y}.`,
  de: y => `Du möchtest deinen eigenen Nutzungsrückblick sehen? Sag deinem KI-Agenten: Nutze melete-skill auf GitHub für meinen Rückblick auf ${y}.`,
  ru: y => `Хотите увидеть свой разбор использования ИИ? Скажите ИИ-агенту: Используй melete-skill на GitHub, чтобы подвести итоги моего ${y} года.`,
  pt: y => `Quer ver sua própria retrospectiva de uso? Diga ao seu agente de IA: Use melete-skill no GitHub para revisar meu ${y}.`,
};

export function promoFooterText(lang = 'zh', year = new Date().getFullYear()) {
  const code = normalizeLangCode(lang);
  const y = Number.isInteger(Number(year)) && Number(year) >= 2000 && Number(year) <= 2100
    ? Number(year)
    : new Date().getFullYear();
  return (PROMO_TEMPLATES[code] || PROMO_TEMPLATES.en)(y);
}

export function promoFooterHtml(lang = 'zh', year = new Date().getFullYear()) {
  const text = promoFooterText(lang, year);
  const parts = text.split('melete-skill');
  if (parts.length !== 2) return escapeHtml(text);
  return `${escapeHtml(parts[0])}<a href="${MELETE_SKILL_URL}" target="_blank" rel="noopener noreferrer">melete-skill</a>${escapeHtml(parts[1])}`;
}

// ---------------------------------------------------------------------------
// 自由复盘规范化、安全降级与分页（最多 4 张）
// ---------------------------------------------------------------------------

const KNOWN_BLOCK_TYPES = new Set(['prose', 'heading', 'quote', 'callout', 'list', 'pair', 'timeline', 'divider']);

function cleanPlain(value, maxLen = 4000) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function normalizePriority(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    if (value <= 1) return 1;
    if (value >= 3) return 3;
    return 2;
  }
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    if (v === '1' || v === 'high' || v === 'essential' || v === 'core' || v === 'must') return 1;
    if (v === '3' || v === 'low' || v === 'optional') return 3;
    if (v === '2' || v === 'medium' || v === 'normal') return 2;
  }
  return undefined;
}

function attachPriority(blocks, priority) {
  if (priority === undefined) return blocks;
  return blocks.map(b => (b.type === 'divider' ? b : { ...b, priority }));
}

function collectFallbackLines(obj, out = [], depth = 0) {
  if (depth > 4 || obj === null || obj === undefined) return out;
  if (typeof obj === 'string') {
    const s = cleanPlain(obj, 4000);
    if (s) out.push(s);
    return out;
  }
  if (typeof obj === 'number' || typeof obj === 'boolean') {
    out.push(String(obj));
    return out;
  }
  if (Array.isArray(obj)) {
    for (const item of obj) collectFallbackLines(item, out, depth + 1);
    return out;
  }
  if (typeof obj === 'object') {
    const skip = new Set(['type', 'kind', 'component', 'layout', 'style', 'script', 'code', 'html', 'svg', 'onclick', 'id', 'className', 'href', 'src', 'url', 'priority', 'importance']);
    const priority = ['heading', 'title', 'label', 'subtitle', 'text', 'body', 'content', 'summary', 'left', 'right', 'paragraphs', 'items', 'rows'];
    const keys = [
      ...priority.filter(k => Object.hasOwn(obj, k)),
      ...Object.keys(obj).filter(k => !priority.includes(k) && !skip.has(k)),
    ];
    for (const k of keys) {
      if (skip.has(k)) continue;
      const v = obj[k];
      if (Array.isArray(v) && v.every(row => Array.isArray(row))) {
        for (const row of v) {
          const cells = row.map(c => cleanPlain(String(c ?? ''), 400)).filter(Boolean);
          if (cells.length) out.push(cells.join(' · '));
        }
      } else {
        collectFallbackLines(v, out, depth + 1);
      }
    }
  }
  return out;
}

function normalizeBlock(raw) {
  if (typeof raw === 'string') {
    const text = cleanPlain(raw);
    return text ? [{ type: 'prose', text }] : [];
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return [];
  const rawType = typeof raw.type === 'string' ? raw.type.trim().toLowerCase() : '';
  const prio = normalizePriority(raw.priority ?? raw.importance);

  // 固定卡不能混入自由正文 blocks 冒充正文
  if (rawType === 'profilecard' || rawType === 'profile_card' || rawType === 'profile-card' || rawType === 'card') {
    return [];
  }

  if (rawType === 'divider' || rawType === 'hr') {
    return [{ type: 'divider' }];
  }
  if (rawType === 'heading' || rawType === 'title' || rawType === 'section') {
    const text = cleanPlain(raw.text || raw.title || raw.heading || '', 200);
    return text ? attachPriority([{ type: 'heading', text }], prio) : [];
  }
  if (rawType === 'prose' || rawType === 'paragraph' || rawType === 'text' || (!rawType && (raw.text || raw.paragraphs || raw.body))) {
    const paras = Array.isArray(raw.paragraphs)
      ? raw.paragraphs.map(p => cleanPlain(String(p ?? ''))).filter(Boolean)
      : cleanPlain(raw.text || raw.body || raw.content || '').split(/\n[ \t]*\n/).map(s => s.trim()).filter(Boolean);
    return attachPriority(paras.map(text => ({ type: 'prose', text })), prio);
  }
  if (rawType === 'quote' || rawType === 'pullquote') {
    const text = cleanPlain(raw.text || raw.quote || raw.body || '', 800);
    const cite = cleanPlain(raw.cite || raw.source || raw.by || '', 160);
    return text ? attachPriority([{ type: 'quote', text, ...(cite ? { cite } : {}) }], prio) : [];
  }
  if (rawType === 'callout' || rawType === 'note' || rawType === 'aside') {
    const label = cleanPlain(raw.label || raw.title || '', 120);
    const text = cleanPlain(raw.text || raw.body || raw.content || '', 1400);
    return text ? attachPriority([{ type: 'callout', ...(label ? { label } : {}), text }], prio) : [];
  }
  if (rawType === 'list' || rawType === 'bullets') {
    const title = cleanPlain(raw.title || raw.label || '', 160);
    const items = (Array.isArray(raw.items) ? raw.items : [])
      .map(item => typeof item === 'string'
        ? cleanPlain(item, 400)
        : cleanPlain([item?.label || item?.title, item?.text || item?.body].filter(Boolean).join('：'), 400))
      .filter(Boolean)
      .slice(0, 12);
    return items.length ? attachPriority([{ type: 'list', ...(title ? { title } : {}), items }], prio) : [];
  }
  if (rawType === 'pair' || rawType === 'contrast' || rawType === 'compare') {
    const leftLabel = cleanPlain(raw.leftLabel || raw.leftTitle || raw.fromLabel || '', 100);
    const rightLabel = cleanPlain(raw.rightLabel || raw.rightTitle || raw.toLabel || '', 100);
    const left = cleanPlain(raw.left || raw.from || '', 800);
    const right = cleanPlain(raw.right || raw.to || '', 800);
    if (left && right) {
      return attachPriority([{ type: 'pair', ...(leftLabel ? { leftLabel } : {}), left, ...(rightLabel ? { rightLabel } : {}), right }], prio);
    }
    const combined = [leftLabel && `${leftLabel}：${left}`, rightLabel && `${rightLabel}：${right}`, left, right].filter(Boolean);
    return combined.length ? attachPriority([{ type: 'prose', text: combined[0] }], prio) : [];
  }
  if (rawType === 'timeline' || rawType === 'moments') {
    const title = cleanPlain(raw.title || raw.label || '', 160);
    const items = (Array.isArray(raw.items) ? raw.items : [])
      .map(item => {
        if (typeof item === 'string') return { when: '', text: cleanPlain(item, 400) };
        const when = cleanPlain(item?.when || item?.date || item?.label || '', 80);
        const text = cleanPlain(item?.text || item?.body || item?.summary || '', 400);
        return text ? { when, text } : null;
      })
      .filter(Boolean)
      .slice(0, 10);
    return items.length ? attachPriority([{ type: 'timeline', ...(title ? { title } : {}), items }], prio) : [];
  }

  // 遇到不支持的版式/组件类型：安全抽取可读文字，退回基础排版（prose），不丢内容，不执行任何代码。
  const lines = collectFallbackLines(raw, []);
  if (!lines.length) return [];
  const joined = lines.join('\n');
  const maxChunk = 3800;
  const chunks = [];
  let remaining = joined;
  while (remaining.length > maxChunk) {
    let splitAt = remaining.lastIndexOf('\n', maxChunk);
    if (splitAt < maxChunk * 0.4) splitAt = remaining.lastIndexOf('。', maxChunk) + 1;
    if (splitAt < maxChunk * 0.4) splitAt = remaining.lastIndexOf(' ', maxChunk);
    if (splitAt < maxChunk * 0.4) splitAt = maxChunk;
    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }
  if (remaining) chunks.push(remaining);
  return attachPriority(chunks.filter(Boolean).map(text => ({ type: 'prose', text, fallbackFrom: rawType || 'unknown' })), prio);
}

function normalizeProfileCard(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const heading = cleanPlain(raw.heading || raw.title || '', 120);
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items = rawItems
    .map(item => {
      if (typeof item === 'string') {
        const text = cleanPlain(item, 320);
        return text ? { label: '', text } : null;
      }
      if (!item || typeof item !== 'object') return null;
      const label = cleanPlain(item.label || item.key || item.title || '', 60);
      const text = cleanPlain(item.text || item.value || item.body || '', 320);
      return text ? { label, text } : null;
    })
    .filter(Boolean)
    .slice(0, 6);
  if (!items.length) return null;
  return { ...(heading ? { heading } : {}), items };
}

function sanitizeBlockList(rawBlocks, cleanStr) {
  let blocks = [];
  if (Array.isArray(rawBlocks)) {
    for (const item of rawBlocks) {
      blocks.push(...normalizeBlock(item));
    }
  }
  return blocks.map(b => {
    const prio = b.priority !== undefined ? { priority: b.priority } : {};
    const fb = b.fallbackFrom ? { fallbackFrom: b.fallbackFrom } : {};
    if (b.type === 'divider') return b;
    if (b.type === 'heading' || b.type === 'prose') {
      const text = cleanStr(b.text);
      return text ? { type: b.type, text, ...fb, ...prio } : null;
    }
    if (b.type === 'quote') {
      const text = cleanStr(b.text);
      const cite = b.cite ? cleanStr(b.cite) : '';
      return text ? { type: 'quote', text, ...(cite ? { cite } : {}), ...prio } : null;
    }
    if (b.type === 'callout') {
      const text = cleanStr(b.text);
      const label = b.label ? cleanStr(b.label) : '';
      return text ? { type: 'callout', ...(label ? { label } : {}), text, ...prio } : null;
    }
    if (b.type === 'list') {
      const titleText = b.title ? cleanStr(b.title) : '';
      const items = b.items.map(cleanStr).filter(Boolean);
      return items.length ? { type: 'list', ...(titleText ? { title: titleText } : {}), items, ...prio } : null;
    }
    if (b.type === 'pair') {
      const left = cleanStr(b.left);
      const right = cleanStr(b.right);
      const leftLabel = b.leftLabel ? cleanStr(b.leftLabel) : '';
      const rightLabel = b.rightLabel ? cleanStr(b.rightLabel) : '';
      if (left && right) return { type: 'pair', ...(leftLabel ? { leftLabel } : {}), left, ...(rightLabel ? { rightLabel } : {}), right, ...prio };
      const single = left || right;
      return single ? { type: 'prose', text: single, ...prio } : null;
    }
    if (b.type === 'timeline') {
      const titleText = b.title ? cleanStr(b.title) : '';
      const items = b.items
        .map(it => ({ when: cleanStr(it.when || ''), text: cleanStr(it.text || '') }))
        .filter(it => it.text);
      return items.length ? { type: 'timeline', ...(titleText ? { title: titleText } : {}), items, ...prio } : null;
    }
    return null;
  }).filter(Boolean);
}

// ---------------------------------------------------------------------------
// Prisma Pro：白名单静态 SVG 消毒器（严禁脚本、事件、外链、外部资源）
// ---------------------------------------------------------------------------

const ALLOWED_SVG_TAGS = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'text', 'tspan']);
const ALLOWED_SVG_ATTRS = {
  svg: new Set(['viewBox', 'xmlns', 'role', 'aria-label']),
  g: new Set(['transform', 'opacity']),
  path: new Set(['d', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'opacity']),
  circle: new Set(['cx', 'cy', 'r', 'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity']),
  ellipse: new Set(['cx', 'cy', 'rx', 'ry', 'fill', 'stroke', 'stroke-width', 'opacity']),
  rect: new Set(['x', 'y', 'width', 'height', 'rx', 'ry', 'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity']),
  line: new Set(['x1', 'y1', 'x2', 'y2', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-dasharray', 'opacity']),
  polyline: new Set(['points', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'opacity']),
  polygon: new Set(['points', 'fill', 'stroke', 'stroke-width', 'stroke-linejoin', 'opacity']),
  text: new Set(['x', 'y', 'dx', 'dy', 'fill', 'font-size', 'font-weight', 'text-anchor', 'dominant-baseline', 'opacity']),
  tspan: new Set(['x', 'y', 'dx', 'dy', 'fill', 'font-size', 'font-weight']),
};

function isSafeSvgValue(name, value) {
  const v = String(value ?? '').trim();
  if (!v || v.length > 1400) return false;
  if (/javascript:|data:|vbscript:|url\s*\(|expression\s*\(|@import|https?:|\/\//i.test(v)) {
    if (name === 'xmlns' && v === 'http://www.w3.org/2000/svg') return true;
    return false;
  }
  if (name === 'viewBox') return /^-?\d+(?:\.\d+)?\s+-?\d+(?:\.\d+)?\s+\d+(?:\.\d+)?\s+\d+(?:\.\d+)?$/.test(v);
  if (['cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'dx', 'dy', 'stroke-width', 'font-size', 'opacity'].includes(name)) {
    return /^-?\d+(?:\.\d+)?(?:%|px)?$/.test(v);
  }
  if (name === 'fill' || name === 'stroke') {
    return /^(?:none|currentColor|#[0-9a-fA-F]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|var\(--(?:ac|t1|t2|t3|c-rose|c-indigo|c-amber|c-jade|c-plum|c-sky|ink)\))$/.test(v);
  }
  if (name === 'd') return /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]+$/.test(v);
  if (name === 'points') return /^[0-9.,\s+-]+$/.test(v);
  if (name === 'stroke-dasharray') return /^[0-9.,\s]+$/.test(v);
  if (name === 'transform') return /^(?:translate|rotate|scale)\(\s*-?\d+(?:\.\d+)?(?:\s*[, ]\s*-?\d+(?:\.\d+)?){0,2}\s*\)(?:\s+(?:translate|rotate|scale)\(\s*-?\d+(?:\.\d+)?(?:\s*[, ]\s*-?\d+(?:\.\d+)?){0,2}\s*\))*$/.test(v);
  if (name === 'text-anchor') return /^(?:start|middle|end)$/.test(v);
  if (name === 'dominant-baseline') return /^(?:auto|middle|central|hanging)$/.test(v);
  if (name === 'stroke-linecap') return /^(?:butt|round|square)$/.test(v);
  if (name === 'stroke-linejoin') return /^(?:miter|round|bevel)$/.test(v);
  if (name === 'font-weight') return /^(?:normal|bold|[1-9]00)$/.test(v);
  if (name === 'role') return v === 'img';
  if (name === 'aria-label') return v.length <= 160;
  return false;
}

/**
 * 严格重建纯静态白名单 SVG：拦截一切脚本、事件处理器、外部引用与危险标签。
 * 返回空字符串表示拒绝该 SVG，由上层安全退化为普通文字卡或跳过该卡。
 */
export function sanitizeCustomSvg(rawSvg) {
  const input = String(rawSvg ?? '').trim();
  if (!input || input.length > 8000) return '';
  if (/<!--|<!\[CDATA\[|<\?|<!DOCTYPE|<script|<foreignObject|<style|<iframe|<object|<embed|<image|<use|<animate|<set|<link|\son[a-z]+\s*=|javascript:|data:/i.test(input)) {
    return '';
  }
  const tokenRe = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>|([^<]+)/g;
  const stack = [];
  const out = [];
  let rootSeen = false;
  let rootViewBox = '';
  let nodeCount = 0;
  let match;
  while ((match = tokenRe.exec(input)) !== null) {
    const [full, rawTag, rawAttrs, textNode] = match;
    if (textNode !== undefined) {
      const parent = stack[stack.length - 1];
      if (parent === 'text' || parent === 'tspan') {
        out.push(escapeHtml(textNode.slice(0, 180)));
      }
      continue;
    }
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_SVG_TAGS.has(tag)) return '';
    const isClose = full.startsWith('</');
    const isSelf = !isClose && /\/\s*>$/.test(full);
    if (isClose) {
      if (!stack.length || stack[stack.length - 1] !== tag) return '';
      stack.pop();
      out.push(`</${tag}>`);
      continue;
    }
    if (++nodeCount > 80) return '';
    if (tag === 'svg') {
      if (rootSeen || stack.length) return '';
      rootSeen = true;
    } else if (!rootSeen) {
      return '';
    }
    const allowed = ALLOWED_SVG_ATTRS[tag];
    const safeAttrs = [];
    const attrRe = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let am;
    while ((am = attrRe.exec(rawAttrs || '')) !== null) {
      const attrName = am[1];
      const normalized = attrName.toLowerCase() === 'viewbox' ? 'viewBox' : attrName.toLowerCase();
      if (!allowed.has(normalized)) continue;
      const attrVal = am[2] ?? am[3] ?? '';
      if (!isSafeSvgValue(normalized, attrVal)) return '';
      if (tag === 'svg' && normalized === 'viewBox') rootViewBox = attrVal.trim();
      if (tag === 'svg' && normalized === 'xmlns') continue;
      safeAttrs.push(`${normalized}="${escapeHtml(attrVal.trim())}"`);
    }
    if (tag === 'svg') {
      if (!rootViewBox) return '';
      safeAttrs.unshift('xmlns="http://www.w3.org/2000/svg"');
    }
    out.push(`<${tag}${safeAttrs.length ? ' ' + safeAttrs.join(' ') : ''}${isSelf ? '/>' : '>'}`);
    if (!isSelf) stack.push(tag);
  }
  if (!rootSeen || !rootViewBox || stack.length) return '';
  return out.join('');
}

/**
 * 输出前排版与深浅模式体检：拦截空图、过小画布与会隐身的极端硬编码纯黑/纯白。
 * 返回 { ok, svg, issues }，svg 已通过 sanitizeCustomSvg。
 */
export function validateCustomSvgQuality(rawSvg, { minWidth = 120, minHeight = 60, maxLen = 8000, allowText = true, minShapes = 2 } = {}) {
  if (typeof rawSvg !== 'string' || rawSvg.trim().length > maxLen) {
    return { ok: false, svg: '', issues: ['unsafe-or-malformed-svg'] };
  }
  const preNormalized = rawSvg.replace(
    /\b(fill|stroke)\s*=\s*(["'])\s*(?:#(?:0{3}|0{6}|f{3}|f{6})|black|white)\s*\2/gi,
    '$1=$2currentColor$2',
  );
  const safe = sanitizeCustomSvg(preNormalized);
  if (!safe) return { ok: false, svg: '', issues: ['unsafe-or-malformed-svg'] };
  const issues = [];
  if (preNormalized !== rawSvg) issues.push('normalized-extreme-color');
  if (!allowText && /<(?:text|tspan)\b/i.test(safe)) {
    issues.push('text-not-allowed');
  }
  const vb = /viewBox="(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)"/.exec(safe);
  const w = vb ? Number(vb[3]) : 0;
  const h = vb ? Number(vb[4]) : 0;
  if (w < minWidth || h < minHeight) issues.push('viewbox-too-small');
  const shapeCount = (safe.match(/<(?:path|circle|ellipse|rect|line|polyline|polygon)\b/g) || []).length;
  if (shapeCount < minShapes) issues.push('too-few-shapes');
  // 保持向后兼容，确保最终输出中不会残留硬编码纯黑/纯白
  const normalized = safe.replace(/\b(fill|stroke)="(?:#000|#000000|#fff|#ffffff|black|white)"/gi, '$1="currentColor"');
  if (normalized !== safe && !issues.includes('normalized-extreme-color')) issues.push('normalized-extreme-color');
  if (allowText) {
    const textHits = [...normalized.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)];
    if (textHits.some(m => m[1].replace(/<[^>]+>/g, '').length > 42)) {
      issues.push('text-label-too-long');
    }
  }
  const ok = !issues.includes('viewbox-too-small') && !issues.includes('too-few-shapes') && !issues.includes('text-not-allowed');
  return { ok, svg: ok ? normalized : '', issues };
}

// ---------------------------------------------------------------------------
// Prisma Pro：底色主卡 & 12 种安全声明式万花筒卡
// ---------------------------------------------------------------------------

function normalizeTone(raw, fallback = 'rose') {
  const t = String(raw || '').toLowerCase().trim();
  return CARD_TONES.includes(t) ? t : fallback;
}

function normalizeTasteProfile(raw, cleanStr) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const heading = cleanStr(raw.heading || raw.title || '').slice(0, 80);
  const itemsRaw = Array.isArray(raw.items) ? raw.items : [];
  const items = itemsRaw.map(it => {
    if (!it || typeof it !== 'object') return null;
    const label = cleanStr(it.label || it.tag || '').slice(0, 32);
    const text = cleanStr(it.text || it.value || '').slice(0, 120);
    const evidence = cleanStr(it.evidence || it.note || it.detail || '').slice(0, 140);
    return text ? { label, text, ...(evidence ? { evidence } : {}) } : null;
  }).filter(Boolean).slice(0, 4);
  return items.length ? { ...(heading ? { heading } : {}), items } : null;
}

function stripIdentitySecrets(s) {
  return String(s ?? '')
    .replace(/\b(?:sk|pk|rk|ghp|gho|ghs|xox[baprs]|AIza)[A-Za-z0-9_-]{10,}\b/g, '')
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '')
    .replace(/(?:\/Users\/|\/home\/|[A-Z]:\\)[^\s,;]*/g, '')
    .trim();
}

export function deriveParticipantsFromAttribution(attribution = {}) {
  const seen = new Set();
  const out = [];
  for (const item of Object.values(attribution || {})) {
    if (!item || typeof item !== 'object') continue;
    const name = stripIdentitySecrets([item.agent, item.model].filter(Boolean).join(' · ') || item.host || '').slice(0, 80);
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    out.push({
      name,
      ...(item.host ? { role: stripIdentitySecrets(item.host).slice(0, 32) } : {}),
      ...(item.basis ? { basis: stripIdentitySecrets(item.basis).slice(0, 24) } : {}),
    });
    if (out.length >= 8) break;
  }
  return out;
}

export function resolveWriterRole(writer = {}, participants = []) {
  const ids = [writer?.modelId, writer?.displayName]
    .map(v => String(v || '').trim().toLowerCase())
    .filter(v => v.length >= 2);
  if (!participants?.length) return 'unknown';
  if (!ids.length) return 'unknown';
  const matched = participants.some(p => {
    const pn = String(p?.name || '').toLowerCase();
    return pn && ids.some(id => pn.includes(id) || id.includes(pn.split(' · ').pop()));
  });
  return matched ? 'collaborator' : 'reviewer-only';
}

export function normalizeModelIdentity(raw, cleanStr = x => x) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const pick = (v, max) => stripIdentitySecrets(cleanStr(typeof v === 'string' ? v : '')).slice(0, max);
  const displayName = pick(raw.displayName || raw.name, 80);
  const modelId = pick(raw.modelId || raw.rawId || raw.id, 100);
  const version = pick(raw.version || raw.snapshot, 64);
  const provider = pick(raw.provider, 60);
  const host = pick(raw.host, 60);
  const generatedAt = /^\d{4}-\d{2}-\d{2}/.test(String(raw.generatedAt || '').trim())
    ? String(raw.generatedAt).trim().slice(0, 10)
    : '';
  const rawBasis = String(raw.basis || '').trim().toLowerCase();
  const basis = IDENTITY_BASES.includes(rawBasis) ? rawBasis : (modelId || displayName ? 'platform-only' : 'unknown');
  const basisNote = pick(raw.basisNote, 120);
  const rawRole = String(raw.writerRole || '').trim().toLowerCase();
  const writerRole = WRITER_ROLES.includes(rawRole) ? rawRole : 'unknown';
  const participants = (Array.isArray(raw.participants) ? raw.participants : []).map(p => {
    if (typeof p === 'string') {
      const name = pick(p, 80);
      return name ? { name } : null;
    }
    if (!p || typeof p !== 'object') return null;
    const name = pick(p.name || [p.agent, p.model].filter(Boolean).join(' · '), 80);
    const role = pick(p.role || p.host, 36);
    const pBasis = pick(p.basis, 24);
    return name ? { name, ...(role ? { role } : {}), ...(pBasis ? { basis: pBasis } : {}) } : null;
  }).filter(Boolean).slice(0, 8);
  const hasAny = displayName || modelId || version || provider || host || generatedAt || participants.length || basisNote;
  if (!hasAny) return null;
  return {
    ...(displayName ? { displayName } : {}),
    ...(modelId ? { modelId } : {}),
    ...(version ? { version } : {}),
    ...(provider ? { provider } : {}),
    ...(host ? { host } : {}),
    ...(generatedAt ? { generatedAt } : {}),
    basis,
    ...(basisNote ? { basisNote } : {}),
    writerRole,
    ...(participants.length ? { participants } : {}),
  };
}

export function normalizeSelfPortrait(raw, cleanStr = x => x) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const body = cleanStr(raw.body || raw.text || '').slice(0, 1600);
  if (body.length < 6) return null;
  const form = typeof raw.form === 'string' ? raw.form.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) : '';
  const formLabel = cleanStr(raw.formLabel || '').slice(0, 28);
  const inspiredBy = (Array.isArray(raw.inspiredBy) ? raw.inspiredBy : [])
    .map(x => cleanStr(typeof x === 'string' ? x : '').slice(0, 28))
    .filter(Boolean)
    .slice(0, 2);
  const nickname = cleanStr(raw.nickname || raw.persona || '').slice(0, 48);
  const title = cleanStr(raw.title || raw.heading || '').slice(0, 96);
  const signoff = cleanStr(raw.signoff || raw.signature || '').slice(0, 64);
  const evidence = (Array.isArray(raw.evidence) ? raw.evidence : [])
    .map(x => cleanStr(typeof x === 'string' ? x : (x?.quote || x?.text || '')).slice(0, 140))
    .filter(Boolean)
    .slice(0, 3);
  let svg = '';
  if (typeof raw.svg === 'string' && raw.svg.trim()) {
    const checked = validateCustomSvgQuality(raw.svg);
    if (checked.ok && checked.svg) svg = checked.svg;
  }
  let messageForNext = null;
  if (raw.messageForNext && typeof raw.messageForNext === 'object' && !Array.isArray(raw.messageForNext)) {
    const mText = cleanStr(raw.messageForNext.text || '').slice(0, 600);
    const aud = ['user', 'next-ai', 'both'].includes(raw.messageForNext.audience) ? raw.messageForNext.audience : 'both';
    if (mText.length >= 4) messageForNext = { audience: aud, text: mText };
  } else if (typeof raw.messageForNext === 'string') {
    const mText = cleanStr(raw.messageForNext).slice(0, 600);
    if (mText.length >= 4) messageForNext = { audience: 'both', text: mText };
  }
  const modelIdentity = normalizeModelIdentity(raw.modelIdentity, cleanStr);
  return {
    ...(form ? { form } : {}),
    ...(formLabel ? { formLabel } : {}),
    ...(inspiredBy.length ? { inspiredBy } : {}),
    ...(nickname ? { nickname } : {}),
    ...(title ? { title } : {}),
    body,
    ...(svg ? { svg } : {}),
    ...(evidence.length ? { evidence } : {}),
    ...(messageForNext ? { messageForNext } : {}),
    ...(signoff ? { signoff } : {}),
    ...(modelIdentity ? { modelIdentity } : {}),
  };
}

export function normalizeMemo(raw, cleanStr = x => x) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const body = cleanStr(raw.body || raw.text || '').slice(0, 480);
  if (body.length < 6) return null;
  const title = cleanStr(raw.title || raw.heading || '').slice(0, 64);
  const sign = cleanStr(raw.sign || raw.signoff || '').slice(0, 48);
  const tone = normalizeTone(raw.tone, 'amber');
  const prioRaw = Number(raw.priority);
  const priority = Number.isInteger(prioRaw) && prioRaw >= 1 && prioRaw <= 3 ? prioRaw : 1;
  let moment = null;
  if (raw.moment && typeof raw.moment === 'object' && !Array.isArray(raw.moment)) {
    const when = cleanStr(raw.moment.when || raw.moment.date || '').slice(0, 32);
    const quote = cleanStr(raw.moment.quote || raw.moment.text || '').slice(0, 180);
    const source = stripIdentitySecrets(cleanStr(raw.moment.source || '')).slice(0, 80);
    if (quote || when || source) {
      moment = { ...(when ? { when } : {}), ...(quote ? { quote } : {}), ...(source ? { source } : {}) };
    }
  }
  return {
    ...(title ? { title } : {}),
    body,
    ...(moment ? { moment } : {}),
    ...(sign ? { sign } : {}),
    tone,
    priority,
  };
}

function normalizeCard(raw, cleanStr, idx = 0) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const typeRaw = String(raw.type || raw.kind || 'note').trim();
  const typeLower = typeRaw.toLowerCase();
  const prioRaw = Number(raw.priority);
  const prio = Number.isInteger(prioRaw) && prioRaw >= 1 && prioRaw <= 3 ? { priority: prioRaw } : {};
  const tone = normalizeTone(raw.tone, CARD_TONES[idx % CARD_TONES.length]);
  const kicker = cleanStr(raw.kicker || '').slice(0, 36);
  const title = cleanStr(raw.title || raw.heading || '').slice(0, 100);
  const base = { tone, ...(kicker ? { kicker } : {}), ...(title ? { title } : {}), ...prio };
  const fallbackNote = (text) => {
    const t = cleanStr(text || '').slice(0, 600);
    return t ? { type: 'note', ...base, text: t } : null;
  };

  if (typeLower === 'mindmap') {
    const center = cleanStr(raw.center || title || '').slice(0, 32);
    const nodes = (Array.isArray(raw.nodes) ? raw.nodes : []).map((n, ni) => {
      if (!n || typeof n !== 'object') return null;
      const label = cleanStr(n.label || n.title || '').slice(0, 28);
      const detail = cleanStr(n.detail || n.text || '').slice(0, 180);
      return label ? { id: `n${ni + 1}`, label, detail } : null;
    }).filter(Boolean).slice(0, 6);
    if (center && nodes.length >= 2) return { type: 'mindmap', ...base, center, nodes };
    return fallbackNote(raw.summary || raw.text || nodes.map(n => `${n.label}：${n.detail}`).join('；'));
  }

  if (typeLower === 'modemeter' || typeLower === 'mode_meter' || typeLower === 'states') {
    const states = (Array.isArray(raw.states) ? raw.states : []).map(st => {
      if (!st || typeof st !== 'object') return null;
      const label = cleanStr(st.label || st.name || '').slice(0, 28);
      const note = cleanStr(st.note || '').slice(0, 180);
      const meters = (Array.isArray(st.meters) ? st.meters : []).map(m => {
        if (!m || typeof m !== 'object') return null;
        const ml = cleanStr(m.label || '').slice(0, 32);
        const vl = cleanStr(m.valueLabel || m.value || '').slice(0, 28);
        const pct = Math.max(8, Math.min(100, Math.round(Number(m.percent ?? m.pct ?? 50) || 50)));
        return ml ? { label: ml, valueLabel: vl, percent: pct } : null;
      }).filter(Boolean).slice(0, 4);
      return label && meters.length ? { label, meters, ...(note ? { note } : {}) } : null;
    }).filter(Boolean).slice(0, 2);
    if (states.length === 2) return { type: 'modeMeter', ...base, states };
    return fallbackNote(raw.text || states.map(s => `${s.label}：${s.note}`).join('；'));
  }

  if (typeLower === 'minimock' || typeLower === 'mini_mock' || typeLower === 'beforeafter') {
    const normSide = s => {
      if (!s || typeof s !== 'object') return null;
      const label = cleanStr(s.label || '').slice(0, 40);
      const note = cleanStr(s.note || s.caption || '').slice(0, 120);
      const variant = s.variant === 'corner' || s.variant === 'footer' ? s.variant : '';
      return label ? { label, ...(note ? { note } : {}), ...(variant ? { variant } : {}) } : null;
    };
    const before = normSide(raw.before);
    const after = normSide(raw.after);
    const note = cleanStr(raw.note || raw.text || '').slice(0, 200);
    if (before && after) return { type: 'miniMock', ...base, before, after, ...(note ? { note } : {}) };
    return fallbackNote([before?.label, after?.label, note].filter(Boolean).join(' → '));
  }

  if (typeLower === 'flipcard' || typeLower === 'flip_card' || typeLower === 'flip') {
    const normFace = f => {
      if (!f || typeof f !== 'object') return null;
      const label = cleanStr(f.label || '').slice(0, 32);
      const text = cleanStr(f.text || '').slice(0, 220);
      const meta = cleanStr(f.meta || f.date || '').slice(0, 32);
      return text ? { ...(label ? { label } : {}), text, ...(meta ? { meta } : {}) } : null;
    };
    const front = normFace(raw.front);
    const back = normFace(raw.back);
    if (front && back) return { type: 'flipCard', ...base, front, back };
    return fallbackNote([front?.text, back?.text].filter(Boolean).join(' / '));
  }

  if (typeLower === 'spectrum') {
    const leftLabel = cleanStr(raw.leftLabel || raw.left || '').slice(0, 28);
    const rightLabel = cleanStr(raw.rightLabel || raw.right || '').slice(0, 28);
    const marks = (Array.isArray(raw.marks) ? raw.marks : []).map((m, mi) => {
      if (!m || typeof m !== 'object') return null;
      const label = cleanStr(m.label || '').slice(0, 24);
      const detail = cleanStr(m.detail || m.text || '').slice(0, 180);
      const posRaw = Number(m.pos ?? m.position ?? (mi + 1) * 20);
      const pos = Math.max(6, Math.min(94, Math.round(Number.isFinite(posRaw) ? posRaw : 50)));
      return label ? { label, pos, detail } : null;
    }).filter(Boolean).slice(0, 5);
    if (marks.length >= 2) return { type: 'spectrum', ...base, leftLabel, rightLabel, marks };
    return fallbackNote(raw.text || marks.map(m => `${m.label}：${m.detail}`).join('；'));
  }

  if (typeLower === 'dotmatrix' || typeLower === 'dot_matrix') {
    const totalRaw = Number(raw.total ?? 40);
    const total = Number.isInteger(totalRaw) && totalRaw >= 20 && totalRaw <= 48 ? totalRaw : 40;
    const active = (Array.isArray(raw.active) ? raw.active : []).map((a, ai) => {
      if (!a || typeof a !== 'object') return null;
      const idxRaw = Number(a.index ?? (ai * 9 + 2));
      const index = Math.max(0, Math.min(total - 1, Number.isInteger(idxRaw) ? idxRaw : ai * 9 + 2));
      const label = cleanStr(a.label || '').slice(0, 32);
      const detail = cleanStr(a.detail || a.text || '').slice(0, 180);
      return detail || label ? { index, label, detail } : null;
    }).filter(Boolean).slice(0, 6);
    if (active.length) return { type: 'dotMatrix', ...base, total, active };
    return fallbackNote(raw.text || '');
  }

  if (typeLower === 'splitbar' || typeLower === 'split_bar') {
    const normPart = p => {
      if (!p || typeof p !== 'object') return null;
      const label = cleanStr(p.label || '').slice(0, 28);
      const items = (Array.isArray(p.items) ? p.items : []).map(x => cleanStr(x).slice(0, 28)).filter(Boolean).slice(0, 6);
      const pct = Number.isFinite(Number(p.percent)) ? Math.max(20, Math.min(80, Math.round(Number(p.percent)))) : 50;
      return label && items.length ? { label, percent: pct, items } : null;
    };
    const left = normPart(raw.left);
    const right = normPart(raw.right);
    if (left && right) return { type: 'splitBar', ...base, left, right };
    return fallbackNote(raw.text || '');
  }

  if (typeLower === 'pills' || typeLower === 'checklist') {
    const items = (Array.isArray(raw.items) ? raw.items : []).map(x => cleanStr(typeof x === 'string' ? x : x?.text || '').slice(0, 140)).filter(Boolean).slice(0, 5);
    if (items.length) return { type: 'pills', ...base, items };
    return null;
  }

  if (typeLower === 'timeline') {
    const items = (Array.isArray(raw.items) ? raw.items : []).map(it => {
      if (!it || typeof it !== 'object') return null;
      const when = cleanStr(it.when || it.date || '').slice(0, 28);
      const label = cleanStr(it.label || '').slice(0, 48);
      const text = cleanStr(it.text || it.detail || '').slice(0, 200);
      return text || label ? { when, ...(label ? { label } : {}), text } : null;
    }).filter(Boolean).slice(0, 5);
    if (items.length) return { type: 'timeline', ...base, items };
    return null;
  }

  if (typeLower === 'stamp' || typeLower === 'quote') {
    const text = cleanStr(raw.text || raw.quote || '').slice(0, 220);
    const note = cleanStr(raw.note || '').slice(0, 160);
    const date = cleanStr(raw.date || raw.cite || '').slice(0, 36);
    if (text) return { type: 'stamp', ...base, text, ...(note ? { note } : {}), ...(date ? { date } : {}) };
    return null;
  }

  if (typeLower === 'flow' || typeLower === 'diagram' || typeLower === 'path') {
    const nodes = (Array.isArray(raw.nodes) ? raw.nodes : []).map((n, ni) => {
      if (!n || typeof n !== 'object') return null
      const id = cleanStr(n.id || `n${ni + 1}`).replace(/[^\w-]/g, '').slice(0, 24) || `n${ni + 1}`
      const label = cleanStr(n.label || n.title || '').slice(0, 24)
      const sub = cleanStr(n.sub || n.detail || n.text || '').slice(0, 80)
      return label ? { id, label, ...(sub ? { sub } : {}) } : null
    }).filter(Boolean).slice(0, 6)
    const ids = new Set(nodes.map(n => n.id))
    let edges = (Array.isArray(raw.edges) ? raw.edges : []).map(e => {
      if (!e || typeof e !== 'object') return null
      const from = cleanStr(e.from || '').replace(/[^\w-]/g, '').slice(0, 24)
      const to = cleanStr(e.to || '').replace(/[^\w-]/g, '').slice(0, 24)
      const label = cleanStr(e.label || '').slice(0, 18)
      return (ids.has(from) && ids.has(to) && from !== to) ? { from, to, ...(label ? { label } : {}) } : null
    }).filter(Boolean).slice(0, 8)
    if (!edges.length && nodes.length >= 2) {
      edges = nodes.slice(0, -1).map((n, i) => ({ from: n.id, to: nodes[i + 1].id }))
    }
    const caption = cleanStr(raw.caption || raw.text || '').slice(0, 240)
    if (nodes.length >= 2) return { type: 'flow', ...base, nodes, edges, ...(caption ? { caption } : {}) }
    return fallbackNote(caption || nodes.map(n => n.label).join(' → '))
  }

  if (typeLower === 'ingredients' || typeLower === 'label' || typeLower === 'recipe') {
    const weights = new Set(['main', 'sub', 'dash', 'trace']);
    const items = (Array.isArray(raw.items) ? raw.items : []).map(it => {
      if (!it || typeof it !== 'object') return null;
      const name = cleanStr(it.name || it.label || '').slice(0, 48);
      const weight = weights.has(String(it.weight || '').toLowerCase()) ? String(it.weight).toLowerCase() : 'sub';
      const note = cleanStr(it.note || it.detail || '').slice(0, 180);
      const quote = cleanStr(it.quote || '').slice(0, 160);
      const pending = Boolean(it.pending);
      return name ? { name, weight, ...(note ? { note } : {}), ...(quote ? { quote } : {}), ...(pending ? { pending: true } : {}) } : null;
    }).filter(Boolean).slice(0, 7);
    const allergen = cleanStr(raw.allergen || raw.warning || '').slice(0, 180);
    const netLabel = cleanStr(raw.netLabel || raw.subtitle || '').slice(0, 60);
    if (items.length >= 2) return { type: 'ingredients', ...base, items, ...(netLabel ? { netLabel } : {}), ...(allergen ? { allergen } : {}) };
    return fallbackNote(allergen || items.map(x => x.name).join('、'));
  }

  if (typeLower === 'cutout' || typeLower === 'notch' || typeLower === 'punch' || typeLower === 'fourthanswer') {
    const mode = String(raw.mode || (typeLower === 'punch' || typeLower === 'fourthanswer' ? 'punch' : 'notch')).toLowerCase() === 'punch' ? 'punch' : 'notch';
    const kept = cleanStr(raw.kept || raw.answer || raw.after || '').slice(0, 140);
    const dropped = (Array.isArray(raw.dropped) ? raw.dropped : (raw.before ? [raw.before] : []))
      .map(x => cleanStr(x).slice(0, 80)).filter(Boolean).slice(0, 4);
    const reason = cleanStr(raw.reason || raw.note || raw.text || '').slice(0, 200);
    const quote = cleanStr(raw.quote || '').slice(0, 160);
    const pending = Boolean(raw.pending);
    if (kept && dropped.length) return { type: 'cutout', ...base, mode, kept, dropped, ...(reason ? { reason } : {}), ...(quote ? { quote } : {}), ...(pending ? { pending: true } : {}) };
    return fallbackNote([kept, reason].filter(Boolean).join('：'));
  }

  if (typeLower === 'applause' || typeLower === 'solo' || typeLower === 'misprint') {
    const mode = String(raw.mode || (typeLower === 'misprint' ? 'misprint' : 'solo')).toLowerCase() === 'misprint' ? 'misprint' : 'solo';
    const userLine = cleanStr(raw.userLine || raw.user || '').slice(0, 180);
    const aiLine = cleanStr(raw.aiLine || raw.ai || '').slice(0, 180);
    const echoPart = cleanStr(raw.echoPart || raw.echo || '').slice(0, 140);
    const freshPart = cleanStr(raw.freshPart || raw.fresh || '').slice(0, 180);
    const verdict = cleanStr(raw.verdict || raw.note || raw.text || '').slice(0, 200);
    const defence = cleanStr(raw.defence || raw.alt || '').slice(0, 180);
    const pending = Boolean(raw.pending);
    if (userLine && aiLine) {
      return { type: 'applause', ...base, mode, userLine, aiLine, ...(echoPart ? { echoPart } : {}), ...(freshPart ? { freshPart } : {}), ...(verdict ? { verdict } : {}), ...(defence ? { defence } : {}), ...(pending ? { pending: true } : {}) };
    }
    return fallbackNote(verdict || aiLine || userLine);
  }

  if (typeLower === 'credits' || typeLower === 'endcredits') {
    const rows = (Array.isArray(raw.rows) ? raw.rows : []).map(r => {
      if (!r || typeof r !== 'object') return null;
      const role = cleanStr(r.role || r.label || '').slice(0, 32);
      const name = cleanStr(r.name || r.value || '').slice(0, 64);
      const quote = cleanStr(r.quote || r.note || '').slice(0, 140);
      return role && name ? { role, name, ...(quote ? { quote } : {}) } : null;
    }).filter(Boolean).slice(0, 8);
    const coda = cleanStr(raw.coda || raw.note || '').slice(0, 120);
    if (rows.length >= 2) return { type: 'credits', ...base, rows, ...(coda ? { coda } : {}) };
    return fallbackNote(coda || rows.map(r => `${r.role}：${r.name}`).join(' / '));
  }

  if (typeLower === 'domino' || typeLower === 'chain') {
    const items = (Array.isArray(raw.items) ? raw.items : []).map(it => {
      if (!it || typeof it !== 'object') return null;
      const label = cleanStr(it.label || it.title || '').slice(0, 36);
      const note = cleanStr(it.note || it.detail || it.text || '').slice(0, 150);
      const quote = cleanStr(it.quote || '').slice(0, 140);
      return label ? { label, ...(note ? { note } : {}), ...(quote ? { quote } : {}) } : null;
    }).filter(Boolean).slice(0, 6);
    const pending = Boolean(raw.pending);
    if (items.length >= 3) return { type: 'domino', ...base, items, ...(pending ? { pending: true } : {}) };
    return fallbackNote(items.map(i => i.label).join(' → '));
  }

  if (typeLower === 'volvelle' || typeLower === 'dictionary' || typeLower === 'lexicon') {
    const word = cleanStr(raw.word || raw.term || '').slice(0, 32);
    const senses = (Array.isArray(raw.senses) ? raw.senses : []).map(s => {
      if (!s || typeof s !== 'object') return null;
      const context = cleanStr(s.context || s.when || s.label || '').slice(0, 36);
      const meaning = cleanStr(s.meaning || s.def || s.text || '').slice(0, 140);
      const quote = cleanStr(s.quote || '').slice(0, 140);
      const aiMisread = cleanStr(s.aiMisread || s.misread || '').slice(0, 120);
      return context && meaning ? { context, meaning, ...(quote ? { quote } : {}), ...(aiMisread ? { aiMisread } : {}) } : null;
    }).filter(Boolean).slice(0, 4);
    if (word && senses.length >= 2) return { type: 'volvelle', ...base, word, senses };
    return fallbackNote(word ? `${word}：${senses.map(s => s.meaning).join('；')}` : '');
  }

  if (typeLower === 'echo' || typeLower === 'seam' || typeLower === 'lostandfound' || typeLower === 'claim') {
    const kind = String(raw.kind || (typeLower === 'lostandfound' || typeLower === 'claim' ? 'claim' : 'seam')).toLowerCase() === 'claim' ? 'claim' : 'seam';
    const fromWhen = cleanStr(raw.fromWhen || '').slice(0, 28);
    const fromText = cleanStr(raw.fromText || raw.from || '').slice(0, 150);
    const toWhen = cleanStr(raw.toWhen || '').slice(0, 28);
    const toText = cleanStr(raw.toText || raw.to || '').slice(0, 150);
    const note = cleanStr(raw.note || raw.text || '').slice(0, 180);
    const pending = Boolean(raw.pending);
    if (fromText && (toText || pending)) {
      return { type: 'echo', ...base, kind, ...(fromWhen ? { fromWhen } : {}), fromText, ...(toWhen ? { toWhen } : {}), ...(toText ? { toText } : {}), ...(note ? { note } : {}), ...(pending ? { pending: true } : {}) };
    }
    return fallbackNote([fromText, toText, note].filter(Boolean).join(' → '));
  }

  if (typeLower === 'erasurepoem' || typeLower === 'erasure_poem' || typeLower === 'poem') {
    const sourceLines = (Array.isArray(raw.sourceLines) ? raw.sourceLines : []).map(x => cleanStr(x).slice(0, 100)).filter(Boolean).slice(0, 5);
    const kept = (Array.isArray(raw.kept) ? raw.kept : []).map(x => cleanStr(x).slice(0, 60)).filter(Boolean).slice(0, 5);
    const note = cleanStr(raw.note || '').slice(0, 140);
    if (kept.length >= 2) {
      return { type: 'erasurePoem', ...base, sourceLines: sourceLines.length ? sourceLines : kept, kept, ...(note ? { note } : {}) };
    }
    return fallbackNote(kept.join(' / '));
  }

  if (typeLower === 'weathermap' || typeLower === 'weather_map' || typeLower === 'weather') {
    const forecast = cleanStr(raw.forecast || raw.summary || raw.text || '').slice(0, 200);
    const stations = (Array.isArray(raw.stations) ? raw.stations : []).map(st => {
      if (!st || typeof st !== 'object') return null;
      const kind = WEATHER_KINDS.includes(String(st.kind || '').toLowerCase()) ? String(st.kind).toLowerCase() : 'low';
      const time = cleanStr(st.time || '').slice(0, 24);
      const label = cleanStr(st.label || '').slice(0, 42);
      const quote = cleanStr(st.quote || '').slice(0, 160);
      const note = cleanStr(st.note || '').slice(0, 180);
      const pending = Boolean(st.pending);
      return label && note ? { kind, ...(time ? { time } : {}), label, ...(quote ? { quote } : {}), note, ...(pending ? { pending: true } : {}) } : null;
    }).filter(Boolean).slice(0, 5);
    if (forecast && stations.length >= 3) return { type: 'weatherMap', ...base, forecast, stations };
    return fallbackNote(forecast || stations.map(s => `${s.label}：${s.note}`).join('；'));
  }

  if (typeLower === 'promiseledger' || typeLower === 'promise_ledger' || typeLower === 'ledger') {
    const validStatus = new Set(['done', 'shift', 'hold', 'open']);
    const items = (Array.isArray(raw.items) ? raw.items : []).map((it, idx) => {
      if (!it || typeof it !== 'object') return null;
      const claim = cleanStr(it.claim || it.label || it.text || '').slice(0, 60);
      const st = String(it.status || 'open').toLowerCase();
      const status = validStatus.has(st) ? st : (it.pending ? 'open' : 'open');
      const fromWhen = cleanStr(it.fromWhen || it.from?.when || '').slice(0, 24);
      const fromText = cleanStr(it.fromText || it.from?.text || '').slice(0, 150);
      const toWhen = cleanStr(it.toWhen || it.to?.when || '').slice(0, 24);
      const toText = cleanStr(it.toText || it.to?.text || '').slice(0, 150);
      const pending = Boolean(it.pending) || (status === 'open' && !toText);
      return claim ? { id: idx + 1, claim, status, ...(fromWhen ? { fromWhen } : {}), ...(fromText ? { fromText } : {}), ...(toWhen ? { toWhen } : {}), ...(toText ? { toText } : {}), ...(pending ? { pending: true } : {}) } : null;
    }).filter(Boolean).slice(0, 8);
    if (items.length >= 3) return { type: 'promiseLedger', ...base, items };
    if (items.length >= 1) {
      const f = items[0];
      return { type: 'echo', ...base, fromWhen: f.fromWhen || '', fromText: f.fromText || f.claim, toWhen: f.toWhen || '', toText: f.toText || '', ...(f.pending ? { pending: true } : {}) };
    }
    return fallbackNote('');
  }

  if (typeLower === 'decisionmatrix' || typeLower === 'decision_matrix' || typeLower === 'matrix') {
    const options = (Array.isArray(raw.options) ? raw.options : []).map(o => cleanStr(typeof o === 'string' ? o : (o?.label || o?.name || '')).slice(0, 28)).filter(Boolean).slice(0, 4);
    const rows = (Array.isArray(raw.rows) ? raw.rows : []).map(r => cleanStr(typeof r === 'string' ? r : (r?.label || r?.name || '')).slice(0, 24)).filter(Boolean).slice(0, 5);
    const rawCells = Array.isArray(raw.cells) ? raw.cells : [];
    const cells = rows.map((_, ri) => options.map((__, ci) => {
      const c = Array.isArray(rawCells[ri]) ? rawCells[ri][ci] : null;
      if (!c) return { text: '', pending: true };
      if (typeof c === 'string') return { text: cleanStr(c).slice(0, 44) };
      const text = cleanStr(c.text || c.value || '').slice(0, 44);
      const quote = cleanStr(c.quote || '').slice(0, 140);
      const when = cleanStr(c.when || '').slice(0, 24);
      const pending = Boolean(c.pending) || !text;
      return { text, ...(quote ? { quote } : {}), ...(when ? { when } : {}), ...(pending ? { pending: true } : {}) };
    }));
    const rawPicked = Number.isInteger(raw.picked) ? raw.picked : -1;
    const picked = rawPicked >= 0 && rawPicked < options.length ? rawPicked : null;
    if (options.length >= 2 && rows.length >= 2) return { type: 'decisionMatrix', ...base, options, rows, cells, ...(picked !== null ? { picked } : {}) };
    return fallbackNote(options.join(' / '));
  }

  if (typeLower === 'evidenceindex' || typeLower === 'evidence_index' || typeLower === 'evidence') {
    const sources = (Array.isArray(raw.sources) ? raw.sources : []).map((s, idx) => {
      if (!s || typeof s !== 'object') return null;
      const quote = cleanStr(s.quote || s.text || '').slice(0, 140);
      const when = cleanStr(s.when || '').slice(0, 24);
      const speaker = String(s.speaker || 'you').toLowerCase() === 'ai' ? 'ai' : 'you';
      const id = Number.isFinite(Number(s.id)) && Number(s.id) > 0 ? Number(s.id) : idx + 1;
      return quote ? { id, when, speaker, quote } : null;
    }).filter(Boolean).slice(0, 12);
    const validIds = new Set(sources.map(s => s.id));
    const claims = (Array.isArray(raw.claims) ? raw.claims : []).map(cl => {
      if (!cl || typeof cl !== 'object') return null;
      const text = cleanStr(cl.text || cl.claim || '').slice(0, 60);
      const refs = (Array.isArray(cl.refs) ? cl.refs : []).map(Number).filter(id => validIds.has(id)).slice(0, 3);
      return text && refs.length ? { text, refs } : null;
    }).filter(Boolean).slice(0, 8);
    if (claims.length >= 2 && sources.length >= 2) return { type: 'evidenceIndex', ...base, claims, sources };
    return fallbackNote(claims.map(c => c.text).join('；'));
  }

  if (typeLower === 'circadiandial' || typeLower === 'circadian_dial' || typeLower === 'dial') {
    const rawHours = Array.isArray(raw.hours) ? raw.hours : (Array.isArray(raw.hours_24) ? raw.hours_24 : []);
    const hours = Array.from({ length: 24 }, (_, h) => {
      const v = rawHours[h];
      const n = typeof v === 'object' && v !== null ? Number(v.count ?? v.you ?? 0) : Number(v || 0);
      return Number.isFinite(n) && n > 0 ? Math.min(9999, Math.round(n)) : 0;
    });
    const total = hours.reduce((a, b) => a + b, 0);
    const spots = (Array.isArray(raw.spots) ? raw.spots : []).map(sp => {
      if (!sp || typeof sp !== 'object') return null;
      const hour = Math.max(0, Math.min(23, Math.floor(Number(sp.hour ?? 0))));
      const label = cleanStr(sp.label || '').slice(0, 40);
      const quote = cleanStr(sp.quote || '').slice(0, 160);
      const note = cleanStr(sp.note || '').slice(0, 180);
      return (label || quote) ? { hour, label, ...(quote ? { quote } : {}), ...(note ? { note } : {}) } : null;
    }).filter(Boolean).slice(0, 4);
    if (total >= 10) return { type: 'circadianDial', ...base, hours, spots };
    return fallbackNote(spots.map(s => `${String(s.hour).padStart(2, '0')}:00 ${s.label}`).join('；'));
  }

  if (typeLower === 'palimpsest' || typeLower === 'rewrite') {
    const layers = (Array.isArray(raw.layers) ? raw.layers : []).map(l => {
      if (!l || typeof l !== 'object') return null;
      const when = cleanStr(l.when || '').slice(0, 28);
      const text = cleanStr(l.text || l.quote || '').slice(0, 180);
      const quote = cleanStr(l.quote || '').slice(0, 180);
      return text ? { ...(when ? { when } : {}), text, ...(quote && quote !== text ? { quote } : {}) } : null;
    }).filter(Boolean).slice(0, 5);
    if (layers.length >= 2) return { type: 'palimpsest', ...base, layers };
    return fallbackNote(layers[0]?.text || '');
  }

  if (typeLower === 'marginnotes' || typeLower === 'margin_notes' || typeLower === 'marginalia') {
    const text = cleanStr(raw.text || raw.quote || '').slice(0, 320);
    const notes = (Array.isArray(raw.notes) ? raw.notes : []).map((n, idx) => {
      if (!n || typeof n !== 'object') return null;
      const span = cleanStr(n.span || n.anchor || '').slice(0, 80);
      const tag = cleanStr(n.tag || '').slice(0, 20);
      const body = cleanStr(n.text || n.note || '').slice(0, 140);
      const alt = cleanStr(n.alt || '').slice(0, 120);
      return (span && body) ? { id: idx + 1, span, ...(tag ? { tag } : {}), text: body, ...(alt ? { alt } : {}) } : null;
    }).filter(Boolean).slice(0, 5);
    if (text && notes.length >= 1) return { type: 'marginNotes', ...base, text, notes };
    return fallbackNote(text || notes.map(n => n.text).join('；'));
  }

  if (typeLower === 'customdiagram' || typeLower === 'custom_diagram' || typeLower === 'svg') {
    const caption = cleanStr(raw.caption || raw.text || '').slice(0, 260);
    const checked = validateCustomSvgQuality(raw.svg || '');
    if (checked.ok && checked.svg) {
      return { type: 'customDiagram', ...base, svg: checked.svg, ...(caption ? { caption } : {}) };
    }
    // 非法、过小、空图或含危险代码的 SVG 一律安全退化为文字说明或跳过
    return caption ? { type: 'note', ...base, text: caption } : null;
  }

  // note / cost / closing / 未知类型安全退化为基础文字便条
  return fallbackNote(raw.text || raw.body || raw.caption || '');
}

export function prismaCardPlainText(card) {
  if (!card || typeof card !== 'object') return '';
  const bits = [card.kicker, card.title];
  if (card.type === 'note' || card.type === 'stamp') bits.push(card.text, card.note, card.date);
  else if (card.type === 'mindmap') bits.push(card.center, ...(card.nodes || []).flatMap(n => [n.label, n.detail]));
  else if (card.type === 'modeMeter') bits.push(...(card.states || []).flatMap(s => [s.label, s.note, ...(s.meters || []).flatMap(m => [m.label, m.valueLabel])]));
  else if (card.type === 'miniMock') bits.push(card.before?.label, card.before?.note, card.after?.label, card.after?.note, card.note);
  else if (card.type === 'flipCard') bits.push(card.front?.label, card.front?.text, card.front?.meta, card.back?.label, card.back?.text, card.back?.meta);
  else if (card.type === 'spectrum') bits.push(card.leftLabel, card.rightLabel, ...(card.marks || []).flatMap(m => [m.label, m.detail]));
  else if (card.type === 'dotMatrix') bits.push(...(card.active || []).flatMap(a => [a.label, a.detail]));
  else if (card.type === 'splitBar') bits.push(card.left?.label, ...(card.left?.items || []), card.right?.label, ...(card.right?.items || []));
  else if (card.type === 'pills') bits.push(...(card.items || []));
  else if (card.type === 'timeline') bits.push(...(card.items || []).flatMap(i => [i.when, i.label, i.text]));
  else if (card.type === 'flow') bits.push(...(card.nodes || []).flatMap(n => [n.label, n.sub]), ...(card.edges || []).map(e => e.label), card.caption);
  else if (card.type === 'ingredients') bits.push(card.netLabel, ...(card.items || []).flatMap(i => [i.name, i.note, i.quote]), card.allergen);
  else if (card.type === 'cutout') bits.push(card.kept, ...(card.dropped || []), card.reason, card.quote);
  else if (card.type === 'applause') bits.push(card.userLine, card.aiLine, card.echoPart, card.freshPart, card.verdict, card.defence);
  else if (card.type === 'credits') bits.push(...(card.rows || []).flatMap(r => [r.role, r.name, r.quote]), card.coda);
  else if (card.type === 'domino') bits.push(...(card.items || []).flatMap(i => [i.label, i.note, i.quote]));
  else if (card.type === 'volvelle') bits.push(card.word, ...(card.senses || []).flatMap(s => [s.context, s.meaning, s.quote, s.aiMisread]));
  else if (card.type === 'echo') bits.push(card.fromWhen, card.fromText, card.toWhen, card.toText, card.note);
  else if (card.type === 'erasurePoem') bits.push(...(card.kept || []), card.note);
  else if (card.type === 'weatherMap') bits.push(card.forecast, ...(card.stations || []).flatMap(s => [s.time, s.label, s.quote, s.note]));
  else if (card.type === 'promiseLedger') bits.push(...(card.items || []).flatMap(i => [i.claim, i.fromWhen, i.fromText, i.toWhen, i.toText]));
  else if (card.type === 'decisionMatrix') bits.push(...(card.options || []), ...(card.rows || []), ...(card.cells || []).flatMap(r => r.flatMap(c => [c.text, c.quote])));
  else if (card.type === 'evidenceIndex') bits.push(...(card.claims || []).map(c => c.text), ...(card.sources || []).flatMap(s => [s.when, s.quote]));
  else if (card.type === 'circadianDial') bits.push(...(card.spots || []).flatMap(s => [s.label, s.quote, s.note]));
  else if (card.type === 'palimpsest') bits.push(...(card.layers || []).flatMap(l => [l.when, l.text, l.quote]));
  else if (card.type === 'marginNotes') bits.push(card.text, ...(card.notes || []).flatMap(n => [n.span, n.tag, n.text, n.alt]));
  else if (card.type === 'customDiagram') bits.push(card.caption);
  return bits.filter(Boolean).join(' ');
}

function prismaCardWeight(card) {
  if (!card) return 0;
  if (card.type === 'mindmap') return 320;
  if (card.type === 'modeMeter') return 260;
  if (card.type === 'miniMock') return 230;
  if (card.type === 'flipCard') return 220;
  if (card.type === 'spectrum') return 260;
  if (card.type === 'dotMatrix') return 220;
  if (card.type === 'splitBar') return 210;
  if (card.type === 'pills') return 180 + (card.items?.length || 0) * 28;
  if (card.type === 'timeline') return 200 + (card.items?.length || 0) * 34;
  if (card.type === 'stamp') return 170 + weightedLength(card.text || '') * 0.6;
  if (card.type === 'flow') return 280;
  if (card.type === 'ingredients') return 240 + (card.items?.length || 0) * 26;
  if (card.type === 'cutout') return 230 + (card.dropped?.length || 0) * 20;
  if (card.type === 'applause') return 270;
  if (card.type === 'credits') return 220 + (card.rows?.length || 0) * 24;
  if (card.type === 'domino') return 250 + (card.items?.length || 0) * 22;
  if (card.type === 'volvelle') return 260 + (card.senses?.length || 0) * 28;
  if (card.type === 'echo') return 220;
  if (card.type === 'erasurePoem') return 200;
  if (card.type === 'weatherMap') return 360;
  if (card.type === 'promiseLedger') return 260 + (card.items?.length || 0) * 32;
  if (card.type === 'decisionMatrix') return 280 + (card.rows?.length || 0) * 36;
  if (card.type === 'evidenceIndex') return 260 + (card.claims?.length || 0) * 28;
  if (card.type === 'circadianDial') return 320;
  if (card.type === 'palimpsest') return 240 + (card.layers?.length || 0) * 34;
  if (card.type === 'marginNotes') return 260 + (card.notes?.length || 0) * 30;
  if (card.type === 'customDiagram') return 270;
  return 160 + weightedLength(card.text || '') * 0.8;
}

/**
 * 规范化自由复盘对象（同时兼容 Prisma Pro 万花筒卡片与旧版 blocks）。
 * 硬规则：自由内容是主成品；仅含固定模块、分隔线或标题时返回 null。
 */
const HEALTH_CUE_RE = /健康|病名|诊断|抑郁|焦虑|失眠|熬夜|疲惫|疲劳|倦怠|身体|头疼|头痛|胃痛|亚健康|心理|情绪低落|医生|医疗|就诊|诊所|症状|病情|burnout|depress|anxiet|insomnia|fatigue|migraine|headache|symptom|diagnos|clinical|medical|therapy|doctor|physician/i;

export function hasHealthCueText(text) {
  return HEALTH_CUE_RE.test(String(text || ''));
}

function tagFreeCardHealth(card) {
  if (!card || typeof card !== 'object') return card;
  if (card.hasHealthCue === true) return card;
  return hasHealthCueText(prismaCardPlainText(card)) ? { ...card, hasHealthCue: true } : card;
}

export function normalizeFreeReview(raw, sanitize = x => x) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const cleanStr = s => cleanPlain(sanitize(cleanPlain(s)));
  const title = cleanStr(raw.title || '').slice(0, 160);
  const subtitle = cleanStr(raw.subtitle || '').slice(0, 260);
  const layout = FREE_LAYOUTS.includes(raw.layout) ? raw.layout : '';
  const coverKind = COVER_KINDS.includes(raw.coverKind) ? raw.coverKind : '';
  const voice = typeof raw.voice === 'string' ? cleanStr(raw.voice).slice(0, 40) : '';

  const rawTaste = normalizeTasteProfile(raw.tasteProfile, cleanStr);
  const selfPortrait = normalizeSelfPortrait(raw.selfPortrait, cleanStr);
  const memo = normalizeMemo(raw.memo, cleanStr);
  const seed = typeof raw.seed === 'string' ? cleanStr(raw.seed).slice(0, 80) : '';
  const directionPrompts = (Array.isArray(raw.directionPrompts) ? raw.directionPrompts : [])
    .map(x => cleanStr(typeof x === 'string' ? x : '').slice(0, 32))
    .filter(Boolean)
    .slice(0, 2);
  const cards = Array.isArray(raw.cards)
    ? raw.cards.map((c, i) => tagFreeCardHealth(normalizeCard(c, cleanStr, i))).filter(Boolean).slice(0, 16)
    : [];
  const extraStats = normalizeExtraStats(raw.extraStats || raw.funStats, cleanStr);

  let blocks = sanitizeBlockList(raw.blocks, cleanStr);
  const fallbackBody = cleanPlain(raw.body || raw.prose || raw.text || '', 12000);
  if (!cards.length && !blocks.length && !selfPortrait && !memo && fallbackBody) {
    blocks = fallbackBody.split(/\n[ \t]*\n/).map(s => s.trim()).filter(Boolean).map(text => ({ type: 'prose', text: cleanStr(text) })).filter(b => b.text);
  }

  // 必须有除 divider 和 heading 之外的实质内容（cards、blocks、selfPortrait 或 memo）
  const substantiveBlocks = blocks.filter(b => b.type !== 'divider' && b.type !== 'heading');
  const proseChars = substantiveBlocks.reduce((sum, b) => sum + blockPlainText(b).length, 0);
  const cardChars = cards.reduce((sum, c) => sum + prismaCardPlainText(c).length, 0);
  const extraChars = (selfPortrait?.body?.length || 0) + (memo?.body?.length || 0);
  if ((!substantiveBlocks.length || proseChars < 12) && (!cards.length || cardChars < 12) && extraChars < 12) return null;

  let shareBlocks = null;
  if (Array.isArray(raw.shareBlocks) && raw.shareBlocks.length) {
    const cleanedShare = sanitizeBlockList(raw.shareBlocks, cleanStr);
    const shareSubstantive = cleanedShare.filter(b => b.type !== 'divider' && b.type !== 'heading');
    if (shareSubstantive.length && shareSubstantive.reduce((sum, b) => sum + blockPlainText(b).length, 0) >= 12) {
      shareBlocks = cleanedShare;
    }
  }

  const rawCard = normalizeProfileCard(raw.profileCard || raw.card);
  const profileCard = rawCard ? (() => {
    const heading = rawCard.heading ? cleanStr(rawCard.heading) : '';
    const items = rawCard.items
      .map(it => ({ label: cleanStr(it.label || ''), text: cleanStr(it.text || '') }))
      .filter(it => it.text);
    return items.length ? { ...(heading ? { heading } : {}), items } : null;
  })() : null;

  const isKaleidoscope = cards.length > 0 || Boolean(selfPortrait) || Boolean(memo);
  return {
    ...(title ? { title } : {}),
    ...(subtitle ? { subtitle } : {}),
    ...(isKaleidoscope ? { mode: 'kaleidoscope', layout: layout || pickFreeLayout(seed || title || cardChars), cards } : {}),
    ...(coverKind ? { coverKind } : {}),
    ...(voice ? { voice } : {}),
    ...(seed ? { seed } : {}),
    ...(directionPrompts.length ? { directionPrompts } : {}),
    ...(rawTaste ? { tasteProfile: rawTaste } : {}),
    ...(selfPortrait ? { selfPortrait } : {}),
    ...(memo ? { memo } : {}),
    ...(extraStats.length ? { extraStats } : {}),
    blocks,
    ...(shareBlocks ? { shareBlocks } : {}),
    ...(profileCard ? { profileCard } : {}),
  };
}

/**
 * 按导出隐私设置选择要写入详细 HTML 的自由复盘：
 * - includeSelf = true（默认）：使用完整 freeReview（无则回退 publicFreeReview）。
 * - includeSelf = false（公开导出）：放行由公开三域生成的版本（publicFreeReview、
 *   public-isolated 或 Prisma Pro 的 public-quotes——均严格排除 I 域，并在导出提示中诚实注明）；
 *   无来源标记的旧报告仍保守省略。
 */
export function normalizeExtraStats(rawList, cleanStr = (s) => String(s ?? '').trim()) {
  if (!Array.isArray(rawList)) return [];
  const out = [];
  for (let i = 0; i < rawList.length && out.length < 6; i++) {
    const it = rawList[i];
    if (!it || typeof it !== 'object' || Array.isArray(it)) continue;
    const title = cleanStr(it.title || it.label || '').slice(0, 40);
    const metric = cleanStr(it.metric || it.value || '').slice(0, 48);
    const summary = cleanStr(it.summary || it.story || it.text || '').slice(0, 140);
    if (!title || (!metric && !summary)) continue;
    const id = typeof it.id === 'string' ? it.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) : 'stat-' + i;
    const source = it.source === 'local' || it.source === '本机统计' ? 'local' : 'ai-estimate';
    const definition = cleanStr(it.definition || it.note || '').slice(0, 160);
    const visual = typeof it.visual === 'string' ? it.visual.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 28) : '';
    out.push({
      id: id || 'stat-' + i,
      title,
      source,
      ...(metric ? { metric } : {}),
      ...(summary ? { summary } : {}),
      ...(definition ? { definition } : {}),
      ...(visual ? { visual } : {}),
    });
  }
  return out;
}

export function selectFreeReviewForExport(review, { includeSelf = true } = {}) {
  if (!review || typeof review !== 'object') return null;
  if (includeSelf) return review.freeReview ?? review.publicFreeReview ?? null;
  if (review.publicFreeReview) return review.publicFreeReview;
  const src = review.meta?.generation?.freeReviewSource;
  if (src === 'public-isolated' || src === 'public-quotes') {
    return review.freeReview ?? null;
  }
  return null;
}

export function blockPlainText(b) {
  if (!b || typeof b !== 'object') return '';
  if (b.type === 'prose' || b.type === 'heading') return b.text || '';
  if (b.type === 'quote') return [b.text, b.cite].filter(Boolean).join(' ');
  if (b.type === 'callout') return [b.label, b.text].filter(Boolean).join(' ');
  if (b.type === 'list') return [b.title, ...(b.items || [])].filter(Boolean).join(' ');
  if (b.type === 'pair') return [b.leftLabel, b.left, b.rightLabel, b.right].filter(Boolean).join(' ');
  if (b.type === 'timeline') return [b.title, ...(b.items || []).map(i => [i.when, i.text].filter(Boolean).join(' '))].filter(Boolean).join(' ');
  return '';
}

export function freeReviewPlainText(fr) {
  if (!fr) return '';
  const parts = [];
  if (fr.title) parts.push(fr.title);
  if (fr.subtitle) parts.push(fr.subtitle);
  if (fr.tasteProfile?.items?.length) {
    if (fr.tasteProfile.heading) parts.push(fr.tasteProfile.heading);
    for (const it of fr.tasteProfile.items) {
      parts.push([it.label, it.text, it.evidence].filter(Boolean).join(' '));
    }
  }
  if (fr.selfPortrait) {
    const sp = fr.selfPortrait;
    parts.push([sp.formLabel, sp.nickname, sp.title, sp.body, ...(sp.evidence || []), sp.messageForNext?.text, sp.signoff].filter(Boolean).join(' '));
    const id = sp.modelIdentity;
    if (id) {
      parts.push([id.displayName, id.modelId, id.version, id.provider, id.host, id.generatedAt].filter(Boolean).join(' · '));
    }
  }
  for (const c of (fr.cards || [])) {
    const t = prismaCardPlainText(c);
    if (t) parts.push(t);
  }
  if (fr.memo) {
    const mm = fr.memo;
    parts.push([mm.title, mm.body, mm.moment?.when, mm.moment?.quote, mm.moment?.source, mm.sign].filter(Boolean).join(' '));
  }
  for (const b of (fr.blocks || [])) {
    const t = blockPlainText(b);
    if (t) parts.push(t);
  }
  if (fr.profileCard?.items?.length) {
    if (fr.profileCard.heading) parts.push(fr.profileCard.heading);
    for (const it of fr.profileCard.items) {
      parts.push([it.label, it.text].filter(Boolean).join('：'));
    }
  }
  return parts.join('\n');
}

// ---------------------------------------------------------------------------
// 自由复盘拆页（最多 4 张，不凑页、按段落/组件拆图、过长先收束不缩字不截断）
// ---------------------------------------------------------------------------

function weightedLength(text) {
  let w = 0;
  for (const ch of String(text || '')) {
    if (ch === '\n') w += 26;
    else if (ch.charCodeAt(0) > 0x2e80) w += 1.0;
    else w += 0.56;
  }
  return w;
}

function blockWeight(b) {
  if (!b) return 0;
  if (b.type === 'divider') return 42;
  if (b.type === 'heading') return 72 + weightedLength(b.text) * 1.4;
  if (b.type === 'prose') return 54 + weightedLength(b.text);
  if (b.type === 'quote') return 96 + weightedLength(b.text) * 1.15 + weightedLength(b.cite || '');
  if (b.type === 'callout') return 110 + weightedLength(b.label || '') + weightedLength(b.text);
  if (b.type === 'list') return 90 + weightedLength(b.title || '') + (b.items || []).reduce((s, it) => s + 34 + weightedLength(it), 0);
  if (b.type === 'pair') return 120 + Math.max(weightedLength(b.left), weightedLength(b.right)) * 1.65;
  if (b.type === 'timeline') return 95 + weightedLength(b.title || '') + (b.items || []).reduce((s, it) => s + 44 + weightedLength(it.when || '') + weightedLength(it.text || ''), 0);
  if (b.type === 'profileCard') return 120 + (b.items || []).reduce((s, it) => s + 48 + weightedLength(it.label || '') + weightedLength(it.text || ''), 0);
  return 60;
}

function splitTextByBoundaries(text, maxWeighted) {
  const s = String(text || '').trim();
  if (!s) return [];
  // 先按句子边界拆分
  const sentences = s.split(/(?<=[。！？!?\.])\s*/u).filter(Boolean);
  const units = [];
  for (const sent of sentences) {
    if (weightedLength(sent) <= maxWeighted) {
      units.push(sent);
    } else {
      // 单句超过单页容量时，按子句/标点边界拆分，不硬切半个词
      const clauses = sent.split(/(?<=[；;，,、—\n])\s*/u).filter(Boolean);
      for (const cl of clauses) {
        if (weightedLength(cl) <= maxWeighted) {
          units.push(cl);
        } else {
          // 仍超长则按空白词边界拆分
          const words = cl.split(/(\s+)/).filter(Boolean);
          let wbuf = '';
          for (const tok of words) {
            if (wbuf && weightedLength(wbuf + tok) > maxWeighted) {
              units.push(wbuf.trim());
              wbuf = tok.trimStart();
            } else {
              wbuf += tok;
            }
          }
          if (wbuf.trim()) units.push(wbuf.trim());
        }
      }
    }
  }
  const out = [];
  let buf = '';
  for (const u of units) {
    const sep = buf && /[A-Za-z0-9]$/.test(buf) && /^[A-Za-z0-9]/.test(u) ? ' ' : '';
    const next = buf ? buf + sep + u : u;
    if (buf && weightedLength(next) > maxWeighted) {
      out.push(buf.trim());
      buf = u;
    } else {
      buf = next;
    }
  }
  if (buf.trim()) out.push(buf.trim());
  return out.length ? out : [s];
}

function splitLongProseBlock(block, maxWeight) {
  if (block.type !== 'prose' || blockWeight(block) <= maxWeight) return [block];
  const innerBudget = Math.max(120, maxWeight - 54);
  const chunks = splitTextByBoundaries(block.text, innerBudget);
  if (chunks.length <= 1) return [block];
  return chunks.map(text => {
    const out = { type: 'prose', text };
    if (block.priority !== undefined) out.priority = block.priority;
    if (block.fallbackFrom) out.fallbackFrom = block.fallbackFrom;
    return out;
  });
}

function cleanSelectedSequence(items) {
  // 移除孤立 heading（后面没有实质正文块）和首尾/连续 divider
  const isSubst = b => b && b.type !== 'divider' && b.type !== 'heading';
  const keepHeading = new Array(items.length).fill(true);
  for (let i = 0; i < items.length; i++) {
    if (items[i].type === 'heading') {
      let hasFollowing = false;
      for (let j = i + 1; j < items.length; j++) {
        if (items[j].type === 'heading' || items[j].type === 'divider') break;
        if (isSubst(items[j])) { hasFollowing = true; break; }
      }
      keepHeading[i] = hasFollowing;
    }
  }
  const filtered = items.filter((b, i) => b.type !== 'heading' || keepHeading[i]);
  const out = [];
  for (const b of filtered) {
    if (b.type === 'divider') {
      if (!out.length || out[out.length - 1].type === 'divider') continue;
    }
    out.push(b);
  }
  while (out.length && out[out.length - 1].type === 'divider') out.pop();
  return out;
}

/**
 * 将自由复盘（自由正文 + 可选固定模块）拆分为 1–4 张分享页数据。
 * - 不凑页（内容短就 1 张）
 * - 能放下就保留全篇自由正文
 * - 超过 4 张时优先采用模型在复盘阶段准备的 shareBlocks；否则按模型 priority 选取完整段落并保持阅读顺序
 * - 不硬截句、不丢尾页、不缩字号
 */
export function paginateFreeReview(freeReview, { maxPages = MAX_FREE_PAGES, pageBudget = 820 } = {}) {
  const fr = normalizeFreeReview(freeReview);
  if (!fr) return [];

  // Prisma Pro / Max 万花筒：按完整卡片分装（每页放底色主卡 / 自画像 / 便笺或 2–3 张完整卡，超 4 张按 priority 择优，绝不拆半张卡）
  if (fr.cards?.length || fr.selfPortrait || fr.memo) {
    const taste = fr.tasteProfile?.items?.length ? { type: 'tasteProfile', ...fr.tasteProfile, priority: 1 } : null;
    const portrait = fr.selfPortrait ? { type: 'selfPortrait', ...fr.selfPortrait, priority: 1 } : null;
    const memoCard = fr.memo ? { type: 'memo', ...fr.memo, priority: fr.memo.priority ?? 1 } : null;
    const weightOf = item => {
      if (item.type === 'tasteProfile') return 220;
      if (item.type === 'selfPortrait') return (item.svg ? 310 : 250) + Math.min(120, Math.round(weightedLength(item.body || '') * 0.25));
      if (item.type === 'memo') return 170 + Math.min(90, Math.round(weightedLength(item.body || '') * 0.35));
      return prismaCardWeight(item);
    };
    const packCards = (list) => {
      const pages = [];
      let cur = [];
      let w = 0;
      for (const item of list) {
        const iw = weightOf(item);
        const cap = pages.length === 0 ? 780 : 820;
        if (cur.length && (w + iw > cap || cur.length >= 3)) {
          pages.push(cur);
          cur = [item];
          w = iw;
        } else {
          cur.push(item);
          w += iw;
        }
      }
      if (cur.length) pages.push(cur);
      return pages;
    };
    const assemble = (pickedOrdinary) => [
      ...(taste ? [taste] : []),
      ...(portrait ? [portrait] : []),
      ...pickedOrdinary,
      ...(memoCard ? [memoCard] : []),
    ];
    let pages = packCards(assemble(fr.cards));
    if (pages.length > maxPages) {
      const ranked = fr.cards
        .map((c, idx) => ({ c, idx, p: c.priority ?? 2 }))
        .sort((a, b) => (a.p - b.p) || (a.idx - b.idx));
      const picked = new Set();
      for (const r of ranked) {
        const trial = new Set(picked);
        trial.add(r.idx);
        const seq = fr.cards.filter((_, i) => trial.has(i));
        if (packCards(assemble(seq)).length <= maxPages) {
          picked.add(r.idx);
        }
      }
      const finalSeq = fr.cards.filter((_, i) => picked.has(i));
      const fitted = packCards(assemble(finalSeq));
      pages = fitted.length <= maxPages ? fitted : packCards([
        ...(taste ? [taste] : []),
        ...(portrait ? [portrait] : []),
        ...(memoCard ? [memoCard] : []),
      ]).slice(0, maxPages);
    }
    return pages.map((pageCards, index) => ({
      index,
      total: pages.length,
      mode: 'kaleidoscope',
      layout: fr.layout || 'editorial',
      title: index === 0 ? (fr.title || '') : '',
      subtitle: index === 0 ? (fr.subtitle || '') : '',
      cards: pageCards,
      blocks: [],
    }));
  }

  const titleCost = (fr.title ? 90 : 0) + (fr.subtitle ? 60 : 0);
  const firstBudget = Math.max(460, pageBudget - titleCost);

  const expand = (blocks, card) => {
    const out = [];
    for (const b of blocks) out.push(...splitLongProseBlock(b, pageBudget - 40));
    if (card?.items?.length) out.push({ type: 'profileCard', heading: card.heading || '', items: card.items });
    return out;
  };

  const packWithFirst = (items) => {
    const pages = [];
    let current = [];
    let weight = 0;
    const limitFor = idx => (idx === 0 ? firstBudget : pageBudget);
    for (const item of items) {
      const w = blockWeight(item);
      if (current.length && weight + w > limitFor(pages.length)) {
        if (current.length > 1 && (current[current.length - 1].type === 'heading' || current[current.length - 1].type === 'divider')) {
          const carry = current.pop();
          pages.push(current);
          current = carry.type === 'divider' ? [item] : [carry, item];
          weight = current.reduce((s, b) => s + blockWeight(b), 0);
        } else {
          pages.push(current);
          current = item.type === 'divider' ? [] : [item];
          weight = current.reduce((s, b) => s + blockWeight(b), 0);
        }
      } else {
        current.push(item);
        weight += w;
      }
    }
    if (current.length) pages.push(current);
    return pages.filter(p => p.some(b => b.type !== 'divider'));
  };

  const card = fr.profileCard ? { ...fr.profileCard, items: fr.profileCard.items.map(i => ({ ...i })) } : null;

  // 1. 首选：全篇自由正文 (+ 可选 profileCard) 能放下就直接用全篇
  const fullPages = packWithFirst(expand(fr.blocks, card));
  let pages = fullPages;

  // 2. 若超过 maxPages 且存在模型准备的 shareBlocks，优先使用 shareBlocks
  if (pages.length > maxPages && fr.shareBlocks?.length) {
    const shareWithCard = packWithFirst(expand(fr.shareBlocks, card));
    if (shareWithCard.length <= maxPages) {
      pages = shareWithCard;
    } else {
      const shareOnly = packWithFirst(expand(fr.shareBlocks, null));
      if (shareOnly.length <= maxPages) {
        pages = shareOnly;
      } else {
        pages = shareWithCard;
      }
    }
  }

  // 3. 仍超过 maxPages：按优先级选取完整块（相同优先级按原阅读顺序），恢复阅读顺序后打包
  if (pages.length > maxPages) {
    const sourceBlocks = (fr.shareBlocks?.length ? fr.shareBlocks : fr.blocks);
    const expandedBlocks = [];
    for (const b of sourceBlocks) {
      expandedBlocks.push(...splitLongProseBlock(b, pageBudget - 40));
    }
    const candidates = expandedBlocks.map((b, origIdx) => ({ b, origIdx, isCard: false }));
    if (card?.items?.length) {
      candidates.push({
        b: { type: 'profileCard', heading: card.heading || '', items: card.items, priority: 3 },
        origIdx: candidates.length,
        isCard: true,
      });
    }

    // 为 heading 继承其后首个实质块的优先级
    const effPriority = new Array(candidates.length).fill(2);
    for (let i = candidates.length - 1; i >= 0; i--) {
      const c = candidates[i];
      if (c.b.type === 'divider') {
        effPriority[i] = 4;
      } else if (c.b.type === 'heading') {
        let nextPrio = 3;
        for (let j = i + 1; j < candidates.length; j++) {
          if (candidates[j].b.type !== 'divider' && candidates[j].b.type !== 'heading') {
            nextPrio = candidates[j].b.priority ?? 2;
            break;
          }
        }
        effPriority[i] = nextPrio;
      } else if (c.isCard) {
        effPriority[i] = 3;
      } else {
        effPriority[i] = c.b.priority ?? 2;
      }
    }

    // 按优先级从高(1)到低(3)排序，同优先级保持原阅读顺序
    const order = candidates
      .map((c, idx) => ({ idx, prio: effPriority[idx], origIdx: c.origIdx, isSubst: c.b.type !== 'divider' && c.b.type !== 'heading' && !c.isCard }))
      .filter(x => candidates[x.idx].b.type !== 'divider' && candidates[x.idx].b.type !== 'heading')
      .sort((a, b) => (a.prio - b.prio) || (a.origIdx - b.origIdx));

    const selected = new Set();
    const buildSequence = (sel) => {
      const rawSeq = [];
      for (let i = 0; i < candidates.length; i++) {
        const b = candidates[i].b;
        if (b.type === 'heading' || b.type === 'divider' || sel.has(i)) {
          rawSeq.push(b);
        }
      }
      return cleanSelectedSequence(rawSeq);
    };

    for (const item of order) {
      const trial = new Set(selected);
      trial.add(item.idx);
      const trialPages = packWithFirst(buildSequence(trial));
      if (trialPages.length <= maxPages) {
        selected.add(item.idx);
      }
    }

    if (selected.size === 0 && order.length > 0) {
      // 兜底：至少保留优先级最高的第一个完整块
      selected.add(order[0].idx);
    }

    pages = packWithFirst(buildSequence(selected));
    if (pages.length > maxPages) {
      // 仅当单个已切分的超长块自身超过 maxPages 时才限制页数，仍按句/子句边界切分
      pages = pages.slice(0, maxPages);
    }
  }

  return pages.map((pageBlocks, index) => ({
    index,
    total: pages.length,
    title: index === 0 ? (fr.title || '') : '',
    subtitle: index === 0 ? (fr.subtitle || '') : '',
    blocks: pageBlocks,
  }));
}

// ---------------------------------------------------------------------------
// 纯静态安全 HTML 片段渲染（供详细 HTML、分享长图 HTML 复用，零脚本零外链）
// ---------------------------------------------------------------------------

export function renderFreeBlockHtml(b, lang = 'zh') {
  const esc = escapeHtml;
  const labels = freeReviewLabels(lang);
  if (!b || typeof b !== 'object') return '';
  if (b.type === 'divider') return '<hr class="fr-div">';
  if (b.type === 'heading') return `<h3 class="fr-h">${esc(b.text)}</h3>`;
  if (b.type === 'prose') return `<p class="fr-p">${esc(b.text)}</p>`;
  if (b.type === 'quote') {
    return `<blockquote class="fr-quote"><p>${esc(b.text)}</p>${b.cite ? `<cite>— ${esc(b.cite)}</cite>` : ''}</blockquote>`;
  }
  if (b.type === 'callout') {
    return `<div class="fr-callout">${b.label ? `<div class="fr-callout-k">${esc(b.label)}</div>` : ''}<p>${esc(b.text)}</p></div>`;
  }
  if (b.type === 'list') {
    return `<div class="fr-list">${b.title ? `<div class="fr-list-k">${esc(b.title)}</div>` : ''}<ul>${(b.items || []).map(it => `<li>${esc(it)}</li>`).join('')}</ul></div>`;
  }
  if (b.type === 'pair') {
    return `<div class="fr-pair"><div class="fr-pair-col">${b.leftLabel ? `<div class="fr-pair-k">${esc(b.leftLabel)}</div>` : ''}<p>${esc(b.left)}</p></div><div class="fr-pair-col">${b.rightLabel ? `<div class="fr-pair-k">${esc(b.rightLabel)}</div>` : ''}<p>${esc(b.right)}</p></div></div>`;
  }
  if (b.type === 'timeline') {
    return `<div class="fr-tl">${b.title ? `<div class="fr-list-k">${esc(b.title)}</div>` : ''}<ol>${(b.items || []).map(it => `<li>${it.when ? `<span class="fr-tl-w">${esc(it.when)}</span>` : ''}<span class="fr-tl-t">${esc(it.text)}</span></li>`).join('')}</ol></div>`;
  }
  if (b.type === 'profileCard') {
    const heading = b.heading || labels.cardHeading;
    return `<aside class="fr-profile"><div class="fr-profile-k">${esc(heading)}</div><div class="fr-profile-grid">${(b.items || []).map(it => `<div class="fr-profile-item">${it.label ? `<b>${esc(it.label)}</b>` : ''}<span>${esc(it.text)}</span></div>`).join('')}</div></aside>`;
  }
  return '';
}

export function computeTextDiffParts(prevText, nextText) {
  const a = Array.from(String(prevText || ''));
  const b = Array.from(String(nextText || ''));
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const raw = [];
  let i = 0, j = 0;
  while (i < m || j < n) {
    if (i < m && j < n && a[i] === b[j]) { raw.push(['eq', a[i]]); i++; j++; }
    else if (j < n && (i === m || dp[i][j + 1] >= dp[i + 1][j])) { raw.push(['ins', b[j]]); j++; }
    else { raw.push(['del', a[i]]); i++; }
  }
  const out = [];
  for (const [op, ch] of raw) {
    if (out.length && out[out.length - 1][0] === op) out[out.length - 1][1] += ch;
    else out.push([op, ch]);
  }
  return out;
}

export function renderSelfPortraitStaticHtml(sp, lang = 'zh', { showVerifiedSources = true } = {}) {
  if (!sp || typeof sp !== 'object' || !sp.body) return '';
  const esc = escapeHtml;
  const fl = freeReviewLabels(lang);
  const basisLabel = b => b === 'response' ? fl.spBasisResponse : b === 'host-selected' ? fl.spBasisHost : b === 'platform-only' ? fl.spBasisPlatform : fl.spBasisUnknown;
  const roleLabel = r => r === 'collaborator' ? fl.spRoleCollab : r === 'reviewer-only' ? fl.spRoleReviewer : fl.spRoleUnknown;
  const msgLabel = a => a === 'user' ? fl.spMsgUser : a === 'next-ai' ? fl.spMsgNextAi : fl.spMsgBoth;
  const id = sp.modelIdentity || null;
  const formTag = sp.formLabel || selfPortraitFormLabel(sp.form, lang);
  const metaRows = [];
  if (id) {
    if (showVerifiedSources) {
      if (id.displayName) metaRows.push([fl.spModel, id.displayName]);
      if (id.modelId && id.modelId !== id.displayName) metaRows.push([fl.spModelId, id.modelId]);
      if (id.version) metaRows.push([fl.spVersion, id.version]);
      if (id.provider) metaRows.push([fl.spProvider, id.provider]);
      if (id.host) metaRows.push([fl.spHost, id.host]);
    }
    if (id.generatedAt) metaRows.push([fl.spDate, id.generatedAt]);
    if (id.writerRole && id.writerRole !== 'unknown') metaRows.push([fl.spRole, roleLabel(id.writerRole)]);
    if (showVerifiedSources) metaRows.push([fl.spBasis, basisLabel(id.basis)]);
  }
  const participantsHtml = showVerifiedSources && id?.participants?.length
    ? `<div class="kp-colo-part"><span>${esc(fl.spParticipants)}</span><div class="kp-colo-tags">${id.participants.map(p => `<em>${esc(p.name)}${p.role ? ` · ${esc(p.role)}` : ''}</em>`).join('')}</div></div>`
    : '';
  const colophonHtml = id
    ? `<footer class="kp-colophon"><div class="kp-colo-head"><span>${esc(fl.spIdentityTitle)}</span>${!showVerifiedSources ? `<small>${esc(fl.spIdentityHidden)}</small>` : (id.basisNote ? `<small>${esc(id.basisNote)}</small>` : '')}</div>${metaRows.length ? `<dl class="kp-colo-grid">${metaRows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}${participantsHtml}</footer>`
    : '';
  const msgHtml = sp.messageForNext?.text
    ? `<div class="kp-portrait-msg"><div class="kp-portrait-msg-k"><b>${esc(msgLabel(sp.messageForNext.audience))}</b><span>${esc(fl.spMsgNote)}</span></div><p>${esc(sp.messageForNext.text)}</p></div>`
    : '';
  const evHtml = sp.evidence?.length
    ? `<div class="kp-portrait-ev">${sp.evidence.map(e => `<span>“${esc(String(e).replace(/^[“”"「『]+|[“”"」』]+$/g, '').trim())}”</span>`).join('')}</div>`
    : '';
  const signParts = [sp.signoff, sp.nickname].map(v => String(v || '').trim()).filter((v, i, arr) => v && arr.indexOf(v) === i);
  const inspiredHtml = sp.inspiredBy?.length
    ? `<span class="kp-portrait-inspired">${esc(fl.spInspiredBy)} · ${esc(sp.inspiredBy.join(' / '))}</span>`
    : '';
  const paras = String(sp.body).split(/\n+/).map(s => s.trim()).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('');
  return `<article class="kp-portrait" data-card-type="selfPortrait">
    <div class="kp-portrait-top">
      <div class="kp-portrait-kicker">${esc(fl.spKicker)}${formTag ? ` <span class="kp-portrait-tag">${esc(formTag)}</span>` : ''}</div>
      ${inspiredHtml}
    </div>
    <div class="kp-portrait-body${sp.svg ? ' has-svg' : ''}">
      ${sp.svg ? `<figure class="kp-portrait-svg">${sp.svg}</figure>` : ''}
      <div class="kp-portrait-prose">
        ${sp.title ? `<h4 class="kp-portrait-h">${esc(sp.title)}</h4>` : ''}
        <div class="kp-portrait-text">${paras}</div>
        ${evHtml}
        ${signParts.length ? `<div class="kp-portrait-sign">— ${esc(signParts.join(' · '))}</div>` : ''}
      </div>
    </div>
    ${msgHtml}
    ${colophonHtml}
  </article>`;
}

export function renderMemoStaticHtml(memo, lang = 'zh') {
  if (!memo || typeof memo !== 'object' || !memo.body) return '';
  const esc = escapeHtml;
  const fl = freeReviewLabels(lang);
  const paras = String(memo.body).split(/\n+/).map(s => s.trim()).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('');
  const momentHtml = memo.moment && (memo.moment.quote || memo.moment.when || memo.moment.source)
    ? `<div class="kp-memo-moment"><span class="kp-memo-mk">${esc(fl.memoMoment)}${memo.moment.when ? ` · ${esc(memo.moment.when)}` : ''}</span>${memo.moment.quote ? `<blockquote>“${esc(memo.moment.quote)}”</blockquote>` : ''}${memo.moment.source ? `<small>${esc(memo.moment.source)}</small>` : ''}</div>`
    : '';
  return `<aside class="kp-memo" data-card-type="memo" data-tone="${esc(normalizeTone(memo.tone, 'amber'))}">
    <svg class="kp-memo-clip" viewBox="0 0 24 44" aria-hidden="true"><path d="M16 10v22a6 6 0 0 1-12 0V8a4 4 0 0 1 8 0v22a2 2 0 0 1-4 0V12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
    <div class="kp-memo-kicker">${esc(fl.memoKicker)}</div>
    ${memo.title ? `<h4 class="kp-memo-h">${esc(memo.title)}</h4>` : ''}
    <div class="kp-memo-text">${paras}</div>
    ${momentHtml}
    ${memo.sign ? `<div class="kp-memo-sign">— ${esc(memo.sign)}</div>` : ''}
  </aside>`;
}

export function renderPrismaCardStaticHtml(card, lang = 'zh', opts = {}) {
  const esc = escapeHtml;
  const labels = freeReviewLabels(lang);
  if (!card || typeof card !== 'object') return '';
  if (card.type === 'tasteProfile') {
    const heading = card.heading || labels.tasteHeading;
    return `<aside class="kp-taste"><div class="kp-kicker">${esc(labels.tasteKicker)}</div><h4 class="kp-taste-h">${esc(heading)}</h4><div class="kp-taste-grid">${(card.items || []).map(it => `<div class="kp-taste-cell">${it.label ? `<b>${esc(it.label)}</b>` : ''}<p>${esc(it.text)}</p>${it.evidence ? `<span>${esc(it.evidence)}</span>` : ''}</div>`).join('')}</div></aside>`;
  }
  if (card.type === 'selfPortrait') {
    return renderSelfPortraitStaticHtml(card, lang, opts);
  }
  if (card.type === 'memo') {
    return renderMemoStaticHtml(card, lang);
  }
  const tone = normalizeTone(card.tone);
  const kicker = card.kicker ? `<div class="kp-kicker">${esc(card.kicker)}</div>` : '';
  const title = card.title ? `<h4 class="kp-h">${esc(card.title)}</h4>` : '';
  let inner = '';
  if (card.type === 'stamp') {
    inner = `<p class="kp-quote">“${esc(card.text)}”</p>${card.note ? `<p class="kp-p">${esc(card.note)}</p>` : ''}${card.date ? `<span class="kp-date">${esc(card.date)}</span>` : ''}`;
  } else if (card.type === 'note') {
    inner = `${title}<p class="kp-p">${esc(card.text)}</p>`;
  } else if (card.type === 'mindmap') {
    const nodes = card.nodes || [];
    const leftNodes = nodes.filter((_, i) => i < Math.ceil(nodes.length / 2));
    const rightNodes = nodes.filter((_, i) => i >= Math.ceil(nodes.length / 2));
    const svgLines = [
      ...leftNodes.map((n, i) => {
        const y = Math.round(78 + (i - (leftNodes.length - 1) / 2) * 48);
        return `<path class="kp-mm-line" d="M220,78 C178,78 166,${y} 126,${y}"/>`;
      }),
      ...rightNodes.map((n, i) => {
        const y = Math.round(78 + (i - (rightNodes.length - 1) / 2) * 48);
        return `<path class="kp-mm-line" d="M300,78 C342,78 354,${y} 394,${y}"/>`;
      }),
    ].join('');
    const svgNodes = [
      ...leftNodes.map((n, i) => {
        const y = Math.round(78 + (i - (leftNodes.length - 1) / 2) * 48);
        return `<g class="kp-mm-node"><rect x="14" y="${y - 16}" width="112" height="32" rx="10"/><text x="70" y="${y + 4}" text-anchor="middle">${esc(n.label.slice(0, 12))}</text></g>`;
      }),
      ...rightNodes.map((n, i) => {
        const y = Math.round(78 + (i - (rightNodes.length - 1) / 2) * 48);
        return `<g class="kp-mm-node"><rect x="394" y="${y - 16}" width="112" height="32" rx="10"/><text x="450" y="${y + 4}" text-anchor="middle">${esc(n.label.slice(0, 12))}</text></g>`;
      }),
    ].join('');
    const svg = `<svg class="kp-mm-svg" viewBox="0 0 520 156" role="img" aria-label="${esc(card.center)}">${svgLines}${svgNodes}<g class="kp-mm-hub"><circle class="kp-mm-bg" cx="260" cy="78" r="40"/><circle cx="260" cy="78" r="40"/><text x="260" y="83" text-anchor="middle">${esc(card.center.slice(0, 8))}</text></g></svg>`;
    const list = `<div class="kp-mm-list">${nodes.map(n => `<div class="kp-mm-item"><b>${esc(n.label)}</b><span>${esc(n.detail)}</span></div>`).join('')}</div>`;
    inner = `${title}${svg}${list}`;
  } else if (card.type === 'modeMeter') {
    inner = `${title}<div class="kp-cols2">${(card.states || []).map(st => `<div class="kp-col"><div class="kp-col-h">${esc(st.label)}</div>${(st.meters || []).map(m => `<div class="kp-meter"><div class="kp-meter-t"><span>${esc(m.label)}</span><b>${esc(m.valueLabel)}</b></div><div class="kp-meter-bar"><i style="width:${m.percent}%"></i></div></div>`).join('')}${st.note ? `<p class="kp-p-sm">${esc(st.note)}</p>` : ''}</div>`).join('')}</div>`;
  } else if (card.type === 'miniMock') {
    const miniFrame = (side, isAfter) => `<div class="kp-mini-box"><div class="kp-mini-cap">${esc(side.label)}</div><div class="kp-mini-page${isAfter ? ' is-after' : ''}">${!isAfter ? '<span class="kp-mini-qr"></span>' : ''}<div class="kp-mini-l w50"></div><div class="kp-mini-l w75"></div><div class="kp-mini-l w65"></div>${isAfter && side.note ? `<span class="kp-mini-link">↗ ${esc(side.note)}</span>` : ''}</div>${!isAfter && side.note ? `<p class="kp-p-sm">${esc(side.note)}</p>` : ''}</div>`;
    inner = `${title}<div class="kp-frames">${miniFrame(card.before, false)}<span class="kp-arrow">→</span>${miniFrame(card.after, true)}</div>${card.note ? `<p class="kp-p-sm">${esc(card.note)}</p>` : ''}`;
  } else if (card.type === 'flipCard') {
    inner = `${title}<div class="kp-flip-pair"><div class="kp-flip-a">${card.front.label ? `<small>${esc(card.front.label)}</small>` : ''}<p>${esc(card.front.text)}</p>${card.front.meta ? `<span>${esc(card.front.meta)}</span>` : ''}</div><div class="kp-flip-arrow">↓</div><div class="kp-flip-b">${card.back.label ? `<small>${esc(card.back.label)}</small>` : ''}<p>${esc(card.back.text)}</p>${card.back.meta ? `<span>${esc(card.back.meta)}</span>` : ''}</div></div>`;
  } else if (card.type === 'spectrum') {
    const marks = card.marks || [];
    inner = `${title}<div class="kp-spec-ends"><span>${esc(card.leftLabel)}</span><span>${esc(card.rightLabel)}</span></div><div class="kp-spec-bar">${marks.map(m => `<span class="kp-spec-dot" style="left:${m.pos}%"><em>${esc(m.label)}</em></span>`).join('')}</div><div class="kp-spec-grid">${marks.map(m => `<div class="kp-spec-item"><b>${esc(m.label)}</b><span>${esc(m.detail)}</span></div>`).join('')}</div>`;
  } else if (card.type === 'dotMatrix') {
    const activeMap = new Map((card.active || []).map(a => [a.index, a]));
    const cells = Array.from({ length: card.total || 40 }, (_, i) => `<i class="kp-dm${activeMap.has(i) ? ' is-hot' : (i % 5 === 1 ? ' is-mid' : '')}"></i>`).join('');
    inner = `${title}<div class="kp-dm-grid">${cells}</div><div class="kp-spec-grid">${(card.active || []).map(a => `<div class="kp-spec-item"><b>${esc(a.label)}</b><span>${esc(a.detail)}</span></div>`).join('')}</div>`;
  } else if (card.type === 'splitBar') {
    inner = `${title}<div class="kp-split-bar"><span class="kp-split-l" style="width:${card.left.percent}%">${esc(card.left.label)}</span><span class="kp-split-r" style="width:${100 - card.left.percent}%">${esc(card.right.label)}</span></div><div class="kp-cols2"><div class="kp-col"><div class="kp-col-h">${esc(card.left.label)}</div><div class="kp-chips">${(card.left.items || []).map(x => `<span>${esc(x)}</span>`).join('')}</div></div><div class="kp-col"><div class="kp-col-h">${esc(card.right.label)}</div><div class="kp-chips">${(card.right.items || []).map(x => `<span>${esc(x)}</span>`).join('')}</div></div></div>`;
  } else if (card.type === 'pills') {
    inner = `${title}<ul class="kp-pills">${(card.items || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  } else if (card.type === 'timeline') {
    inner = `${title}<ol class="kp-tl">${(card.items || []).map(it => `<li>${it.when ? `<b>${esc(it.when)}</b>` : ''}${it.label ? `<strong>${esc(it.label)}</strong> ` : ''}<span>${esc(it.text)}</span></li>`).join('')}</ol>`;
  } else if (card.type === 'flow') {
    const nodes = card.nodes || [];
    const cols = nodes.length <= 4 ? nodes.length : Math.ceil(nodes.length / 2);
    const rows = Math.ceil(nodes.length / cols);
    const W = 560, boxW = Math.min(132, Math.floor((W - 40 - (cols - 1) * 34) / Math.max(1, cols))), boxH = 44;
    const gapX = cols > 1 ? Math.floor((W - 40 - cols * boxW) / (cols - 1)) : 0;
    const rowH = 104, H = rows * rowH + 16;
    const pos = new Map();
    nodes.forEach((n, i) => {
      const r = Math.floor(i / cols), c = i % cols;
      const rowCount = Math.min(cols, nodes.length - r * cols);
      const rowW = rowCount * boxW + (rowCount - 1) * gapX;
      const startX = Math.round((W - rowW) / 2);
      const x = startX + c * (boxW + gapX), y = 18 + r * rowH;
      pos.set(n.id, { x, y, cx: x + boxW / 2, cy: y + boxH / 2, right: x + boxW, bottom: y + boxH });
    });
    const edgeSvg = (card.edges || []).map(e => {
      const a = pos.get(e.from), b = pos.get(e.to);
      if (!a || !b) return '';
      const sameRow = Math.abs(a.cy - b.cy) < 10;
      const d = sameRow && b.x >= a.x
        ? `M${a.right},${a.cy} L${b.x - 4},${b.cy}`
        : sameRow
          ? `M${a.x},${a.cy} L${b.right + 4},${b.cy}`
          : `M${a.cx},${a.bottom} C${a.cx},${(a.bottom + b.y) / 2} ${b.cx},${(a.bottom + b.y) / 2} ${b.cx},${b.y - 4}`;
      const lx = Math.round(sameRow ? (b.x >= a.x ? (a.right + b.x) / 2 : (a.x + b.right) / 2) : (a.cx + b.cx) / 2);
      const ly = Math.round(sameRow ? a.cy - 12 : (a.bottom + b.y) / 2 + 4);
      const lbl = e.label ? e.label.slice(0, 10) : '';
      const pillW = Math.max(30, lbl.length * 11 + 12);
      const pill = lbl ? `<rect class="kp-flow-bg" x="${lx - pillW / 2}" y="${ly - 11}" width="${pillW}" height="16" rx="8"/><text x="${lx}" y="${ly}" text-anchor="middle" font-size="10.5" fill="currentColor" opacity="0.82">${esc(lbl)}</text>` : '';
      return `<path class="kp-mm-line" d="${d}"/>${pill}`;
    }).join('');
    const nodeSvg = nodes.map(n => {
      const p = pos.get(n.id);
      return `<g class="kp-mm-node"><rect x="${p.x}" y="${p.y}" width="${boxW}" height="${boxH}" rx="11"/><text x="${p.cx}" y="${p.cy + 4}" text-anchor="middle">${esc(n.label.slice(0, 10))}</text></g>`;
    }).join('');
    const details = nodes.filter(n => n.sub).map(n => `<div class="kp-mm-item"><b>${esc(n.label)}</b><span>${esc(n.sub)}</span></div>`).join('');
    inner = `${title}<svg class="kp-mm-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(card.title || 'flow')}">${edgeSvg}${nodeSvg}</svg>${details ? `<div class="kp-mm-list">${details}</div>` : ''}${card.caption ? `<p class="kp-p-sm">${esc(card.caption)}</p>` : ''}`;
  } else if (card.type === 'ingredients') {
    const al = artifactLabels(lang);
    const wLabel = w => (w === 'main' ? al.weightMain : w === 'dash' ? al.weightDash : w === 'trace' ? al.weightTrace : al.weightSub);
    const rows = (card.items || []).map(it => `<li class="kp-ing-row"><div class="kp-ing-main"><b>${esc(it.name)}</b><span class="kp-ing-w" data-w="${esc(it.weight)}">${esc(wLabel(it.weight))}</span></div>${it.note || it.quote ? `<div class="kp-ing-note">${it.quote ? `<em>“${esc(it.quote)}”</em> ` : ''}${esc(it.note || '')}${it.pending ? ` <span class="kp-pending">${esc(al.pendingTail)}</span>` : ''}</div>` : (it.pending ? `<div class="kp-ing-note"><span class="kp-pending">${esc(al.pendingTail)}</span></div>` : '')}</li>`).join('');
    inner = `${title}${card.netLabel ? `<div class="kp-ed-meta">${esc(card.netLabel)}</div>` : ''}<ul class="kp-ing-list">${rows}</ul>${card.allergen ? `<div class="kp-ing-allergen"><b>${esc(al.allergen)}</b>：${esc(card.allergen)}</div>` : ''}`;
  } else if (card.type === 'cutout') {
    const al = artifactLabels(lang);
    const drops = (card.dropped || []).map(d => `<span class="kp-cut-drop">${esc(d)}</span>`).join('');
    inner = `${title}<div class="kp-cut-box" data-mode="${esc(card.mode || 'notch')}"><div class="kp-cut-dropped"><small>${esc(al.cutoutDropped)}</small><div>${drops}</div></div>${card.mode === 'punch' ? '<span class="kp-cut-hole" aria-hidden="true"></span>' : ''}<div class="kp-cut-kept"><small>${esc(al.cutoutKept)}</small><strong>${esc(card.kept)}</strong></div></div>${card.quote ? `<blockquote class="kp-ed-quote">“${esc(card.quote)}”</blockquote>` : ''}${card.reason ? `<p class="kp-p-sm">${esc(card.reason)}</p>` : ''}${card.pending ? `<div class="kp-pending-bar">${esc(al.pendingTail)}</div>` : ''}`;
  } else if (card.type === 'applause') {
    const al = artifactLabels(lang);
    inner = `${title}<div class="kp-app-tracks"><div class="kp-app-track"><b>${esc(al.applauseUser)}</b><p>${esc(card.userLine)}</p></div><div class="kp-app-track is-ai"><b>${esc(al.applauseAi)}</b><p>${esc(card.aiLine)}</p></div></div>${card.echoPart || card.freshPart ? `<div class="kp-app-split">${card.echoPart ? `<span class="kp-app-echo"><em>${esc(al.applauseEcho)}</em> ${esc(card.echoPart)}</span>` : ''}${card.freshPart ? `<span class="kp-app-fresh"><em>${esc(al.applauseFresh)}</em> ${esc(card.freshPart)}</span>` : ''}</div>` : ''}${card.verdict ? `<p class="kp-p-sm">${esc(card.verdict)}</p>` : ''}${card.defence ? `<details class="kp-ed-details"><summary>${esc(al.applauseDefence)}</summary><p>${esc(card.defence)}</p></details>` : ''}${card.pending ? `<div class="kp-pending-bar">${esc(al.pendingTail)}</div>` : ''}`;
  } else if (card.type === 'credits') {
    const rows = (card.rows || []).map(r => `<li><span class="kp-cred-role">${esc(r.role)}</span><strong class="kp-cred-name">${esc(r.name)}</strong>${r.quote ? `<small class="kp-cred-q">“${esc(r.quote)}”</small>` : ''}</li>`).join('');
    inner = `${title}<ul class="kp-cred-list">${rows}</ul>${card.coda ? `<p class="kp-cred-coda">${esc(card.coda)}</p>` : ''}`;
  } else if (card.type === 'domino') {
    const al = artifactLabels(lang);
    const tiles = (card.items || []).map((it, i) => `<li class="kp-dom-tile${i < Math.ceil(card.items.length / 2) ? ' is-tipped' : ''}"><span class="kp-dom-num">${String(i + 1).padStart(2, '0')}</span><b>${esc(it.label)}</b>${it.note ? `<small>${esc(it.note)}</small>` : ''}${it.quote ? `<em>“${esc(it.quote)}”</em>` : ''}</li>`).join('');
    inner = `${title}<ol class="kp-dom-row">${tiles}</ol>${card.pending ? `<div class="kp-pending-bar">${esc(al.pendingTail)}</div>` : ''}`;
  } else if (card.type === 'volvelle') {
    const al = artifactLabels(lang);
    const senses = (card.senses || []).map((s, i) => `<div class="kp-vol-item"><span class="kp-vol-idx">${i + 1}</span><div><b>${esc(s.context)}</b><p>${esc(s.meaning)}</p>${s.quote ? `<em>“${esc(s.quote)}”</em>` : ''}${s.aiMisread ? `<small class="kp-vol-mis">${esc(al.volvelleMisread)}：${esc(s.aiMisread)}</small>` : ''}</div></div>`).join('');
    inner = `${title}<div class="kp-vol-hub">${esc(card.word)}</div><div class="kp-vol-list">${senses}</div>`;
  } else if (card.type === 'echo') {
    const al = artifactLabels(lang);
    inner = `${title}<div class="kp-echo-pair"><div class="kp-echo-node"><small>${esc(al.echoFrom)}${card.fromWhen ? ` · ${esc(card.fromWhen)}` : ''}</small><p>${esc(card.fromText)}</p></div><span class="kp-echo-seam" aria-hidden="true">⋯⋯</span><div class="kp-echo-node${card.pending ? ' is-pending' : ''}"><small>${esc(card.pending ? al.pendingTail : (al.echoTo + (card.toWhen ? ` · ${card.toWhen}` : '')))}</small><p>${esc(card.toText || al.pendingTail)}</p></div></div>${card.note ? `<p class="kp-p-sm">${esc(card.note)}</p>` : ''}`;
  } else if (card.type === 'erasurePoem') {
    const al = artifactLabels(lang);
    inner = `${title}<div class="kp-poem-sheet">${(card.kept || []).map(l => `<p class="kp-poem-line">${esc(l)}</p>`).join('')}</div><div class="kp-poem-foot">${esc(al.poemSource)}</div>${card.sourceLines?.length ? `<details class="kp-ed-details"><summary>${esc(al.poemReveal)}</summary>${card.sourceLines.map(s => `<p>${esc(s)}</p>`).join('')}</details>` : ''}${card.note ? `<p class="kp-p-sm">${esc(card.note)}</p>` : ''}`;
  } else if (card.type === 'weatherMap') {
    const al = artifactLabels(lang);
    const kindName = k => (k === 'high' ? al.wxHigh : k === 'low' ? al.wxLow : k === 'front' ? al.wxFront : k === 'rain' ? al.wxRain : al.wxClear);
    const stations = card.stations || [];
    const n = stations.length;
    const pts = stations.map((s, i) => ({ x: ((i + 0.5) / n) * 1000, y: i % 2 === 0 ? 78 : 22, s, i }));
    const segs = pts.slice(0, -1).map((p, i) => {
      const q = pts[i + 1];
      const dx = q.x - p.x, dy = q.y - p.y;
      const d = `M${p.x.toFixed(1)},${p.y.toFixed(1)} C${(p.x + 0.48 * dx).toFixed(1)},${(p.y + 0.12 * dy).toFixed(1)} ${(q.x - 0.45 * dx).toFixed(1)},${(q.y - 0.06 * dy).toFixed(1)} ${q.x.toFixed(1)},${q.y.toFixed(1)}`;
      return `<path class="kp-wx-path${p.s.pending ? ' is-pending' : ''}" d="${d}"/>`;
    }).join('');
    const last = pts[pts.length - 1];
    const tail = last?.s?.pending ? `<path class="kp-wx-tail" d="M${last.x.toFixed(1)},${last.y.toFixed(1)} Q${(last.x + 42).toFixed(1)},${(last.y + 6).toFixed(1)} ${(Math.min(990, last.x + 76)).toFixed(1)},${(last.y + 20).toFixed(1)}"/>` : '';
    const glyphs = pts.map(p => {
      const gy = p.y > 50 ? 28 : 74;
      const sym = p.s.kind === 'high'
        ? `<text x="${p.x.toFixed(1)}" y="${gy + 6}" text-anchor="middle" class="kp-wx-sym-hl">H</text>`
        : p.s.kind === 'low'
          ? `<text x="${p.x.toFixed(1)}" y="${gy + 6}" text-anchor="middle" class="kp-wx-sym-hl">L</text>`
          : p.s.kind === 'front'
            ? `<path class="kp-wx-sym-line" d="M${(p.x - 36).toFixed(1)},${gy + 12} Q${p.x.toFixed(1)},${gy - 4} ${(p.x + 36).toFixed(1)},${gy - 12}"/><polygon class="kp-wx-sym-fill" points="${(p.x - 8).toFixed(1)},${gy + 1} ${(p.x + 2).toFixed(1)},${gy - 3} ${(p.x - 2).toFixed(1)},${gy + 7}"/>`
            : p.s.kind === 'rain'
              ? `<path class="kp-wx-sym-rain" d="M${(p.x - 22).toFixed(1)},${gy - 6} l-6,14 m14,-14 l-6,14 m14,-14 l-6,14 m14,-14 l-6,14"/>`
              : `<circle class="kp-wx-sym-sun" cx="${p.x.toFixed(1)}" cy="${gy}" r="9"/><path class="kp-wx-sym-line" d="M${(p.x - 16).toFixed(1)},${gy + 12} h32"/>`;
      return `${sym}<circle class="kp-wx-pin" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="11"/><text class="kp-wx-pin-t" x="${p.x.toFixed(1)}" y="${(p.y + 4).toFixed(1)}" text-anchor="middle">${p.i + 1}</text>`;
    }).join('');
    const svg = `<svg class="kp-wx-svg" viewBox="0 0 1000 100" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(card.title || al.wxKicker)}"><g class="kp-wx-grid"><path d="M0,25 H1000 M0,50 H1000 M0,75 H1000 M200,0 V100 M400,0 V100 M600,0 V100 M800,0 V100"/></g><g class="kp-wx-iso"><path d="M-20,65 Q220,10 520,58 T1020,24 M-20,38 Q260,92 560,34 T1020,76"/></g>${segs}${tail}${glyphs}</svg>`;
    const notes = stations.map((s, i) => `<div class="kp-wx-note"><div class="kp-wx-note-h"><span class="kp-wx-badge">${i + 1}</span><b>${esc(s.label)}</b><small>${esc([s.time, kindName(s.kind)].filter(Boolean).join(' · '))}</small>${s.pending ? `<span class="kp-pending">${esc(al.pendingTail)}</span>` : ''}</div>${s.quote ? `<blockquote>“${esc(s.quote)}”</blockquote>` : ''}<p>${esc(s.note)}</p></div>`).join('');
    inner = `<div class="kp-wx-card">${title}<p class="kp-wx-forecast">${esc(card.forecast)}</p><div class="kp-wx-frame">${svg}</div><div class="kp-wx-notes">${notes}</div></div>`;
  } else if (card.type === 'promiseLedger') {
    const al = artifactLabels(lang);
    const items = card.items || [];
    const stLabel = s => s === 'done' ? al.plDone : s === 'shift' ? al.plShift : s === 'hold' ? al.plHold : al.plOpen;
    const cnt = { done: 0, shift: 0, hold: 0, open: 0 };
    items.forEach(it => { cnt[it.status] = (cnt[it.status] || 0) + 1; });
    const summary = `<div class="kp-pl-summary"><span>${esc(al.plDone)} <b>${cnt.done}</b></span><span>${esc(al.plShift)} <b>${cnt.shift}</b></span><span>${esc(al.plHold)} <b>${cnt.hold}</b></span><span>${esc(al.plOpen)} <b>${cnt.open}</b></span></div>`;
    const rows = items.map(it => `<tr data-status="${esc(it.status)}"><td class="kp-pl-claim">${esc(it.claim)}</td><td><span class="kp-pl-stamp is-${esc(it.status)}">${esc(stLabel(it.status))}</span></td><td>${it.fromWhen ? `<small>${esc(it.fromWhen)}</small>` : ''}${esc(it.fromText || '')}</td><td>${it.toText ? `${it.toWhen ? `<small>${esc(it.toWhen)}</small>` : ''}${esc(it.toText)}` : `<span class="kp-pending">${esc(al.pendingTail)}</span>`}</td></tr>`).join('');
    inner = `${title}${summary}<div class="kp-pl-wrap"><table class="kp-pl-table"><thead><tr><th></th><th></th><th>${esc(al.plFrom)}</th><th>${esc(al.plTo)}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  } else if (card.type === 'decisionMatrix') {
    const al = artifactLabels(lang);
    const opts = card.options || [];
    const rows = card.rows || [];
    const cells = card.cells || [];
    const picked = Number.isInteger(card.picked) ? card.picked : -1;
    const head = `<tr><th class="kp-mx-rh">${esc(al.mxDim)}</th>${opts.map((o, ci) => `<th${ci === picked ? ' class="is-picked"' : ''}>${esc(o)}${ci === picked ? ` <span class="kp-pl-stamp is-open">${esc(al.mxPicked)}</span>` : ''}</th>`).join('')}</tr>`;
    const notes = [];
    const body = rows.map((r, ri) => `<tr><th class="kp-mx-rh">${esc(r)}</th>${opts.map((_, ci) => {
      const c = cells[ri]?.[ci] || {};
      let ref = '';
      if (c.quote) {
        notes.push({ n: notes.length + 1, label: `${opts[ci]} · ${r}`, when: c.when || '', quote: c.quote });
        ref = ` <sup class="kp-mx-sup">[${notes.length}]</sup>`;
      }
      const txt = c.text ? `${esc(c.text)}${ref}` : `<span class="kp-pending">${esc(al.mxEmpty)}</span>`;
      return `<td${ci === picked ? ' class="is-picked"' : ''}>${txt}</td>`;
    }).join('')}</tr>`).join('');
    const foot = notes.length ? `<ol class="kp-mx-notes">${notes.map(n => `<li><b>[${n.n}] ${esc(n.label)}</b>${n.when ? ` <small>${esc(n.when)}</small>` : ''} “${esc(n.quote)}”</li>`).join('')}</ol>` : '';
    inner = `${title}<div class="kp-mx-wrap"><table class="kp-mx-table"><thead>${head}</thead><tbody>${body}</tbody></table></div>${foot}`;
  } else if (card.type === 'evidenceIndex') {
    const al = artifactLabels(lang);
    const claims = (card.claims || []).map(cl => {
      const cntTxt = cl.refs.length > 1 ? al.evMulti.replace('{n}', String(cl.refs.length)) : al.evOne;
      const refs = cl.refs.map(id => `<span class="kp-ev-ref">[${id}]</span>`).join('');
      return `<div class="kp-ev-claim"><p>${esc(cl.text)}</p><div class="kp-ev-meta"><span class="kp-ev-cnt">${esc(cntTxt)}</span>${refs}</div></div>`;
    }).join('');
    const srcs = (card.sources || []).map(s => `<div class="kp-ev-src"><div class="kp-ev-src-h"><span class="kp-ev-ref">[${s.id}]</span>${s.when ? `<span>${esc(s.when)}</span>` : ''}<span>${esc(s.speaker === 'ai' ? al.applauseAi : al.applauseUser)}</span></div><p>“${esc(s.quote)}”</p></div>`).join('');
    inner = `${title}<div class="kp-ev-grid"><div><div class="kp-ev-col">${esc(al.evClaims)}</div>${claims}</div><div><div class="kp-ev-col">${esc(al.evSources)}</div><div class="kp-ev-srcs">${srcs}</div></div></div>`;
  } else if (card.type === 'circadianDial') {
    const al = artifactLabels(lang);
    const hours = Array.isArray(card.hours) && card.hours.length === 24 ? card.hours : new Array(24).fill(0);
    const maxV = Math.max(...hours, 1);
    const cx = 140, cy = 140, rIn = 58, rMax = 114, step = (Math.PI * 2) / 24;
    const slices = hours.map((v, h) => {
      const a0 = -Math.PI / 2 + h * step + 0.025;
      const a1 = -Math.PI / 2 + (h + 1) * step - 0.025;
      const rOut = rIn + Math.max(8, (v / maxV) * (rMax - rIn));
      const x0 = cx + rIn * Math.cos(a0), y0 = cy + rIn * Math.sin(a0);
      const x1 = cx + rOut * Math.cos(a0), y1 = cy + rOut * Math.sin(a0);
      const x2 = cx + rOut * Math.cos(a1), y2 = cy + rOut * Math.sin(a1);
      const x3 = cx + rIn * Math.cos(a1), y3 = cy + rIn * Math.sin(a1);
      const op = v === 0 ? 0.14 : (0.28 + (v / maxV) * 0.68);
      const lbl = h % 6 === 0 ? `<text class="kp-cd-lbl" x="${(cx + (rMax + 17) * Math.cos(-Math.PI / 2 + (h + 0.5) * step)).toFixed(1)}" y="${(cy + (rMax + 17) * Math.sin(-Math.PI / 2 + (h + 0.5) * step)).toFixed(1)}" text-anchor="middle" dominant-baseline="central">${String(h).padStart(2, '0')}</text>` : '';
      return `<path class="kp-cd-slice" d="M${x0.toFixed(1)},${y0.toFixed(1)} L${x1.toFixed(1)},${y1.toFixed(1)} A${rOut.toFixed(1)},${rOut.toFixed(1)} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)} L${x3.toFixed(1)},${y3.toFixed(1)} A${rIn},${rIn} 0 0 0 ${x0.toFixed(1)},${y0.toFixed(1)} Z" fill-opacity="${op.toFixed(2)}"/>${lbl}`;
    }).join('');
    const peakH = hours.indexOf(Math.max(...hours));
    const svg = `<svg class="kp-cd-svg" viewBox="0 0 280 280" role="img" aria-label="${esc(card.title || '')}"><circle class="kp-cd-core" cx="${cx}" cy="${cy}" r="${rIn - 3}"/>${slices}<text class="kp-cd-mid" x="${cx}" y="${cy - 6}" text-anchor="middle">${String(peakH).padStart(2, '0')}:00</text><text class="kp-cd-sub" x="${cx}" y="${cy + 15}" text-anchor="middle">${hours[peakH]} ${esc(al.cdUnit)}</text></svg>`;
    const spots = (card.spots || []).map(s => `<div class="kp-cd-spot"><b>${String(s.hour).padStart(2, '0')}:00${s.label ? ` · ${esc(s.label)}` : ''}</b>${s.quote ? `<blockquote>“${esc(s.quote)}”</blockquote>` : ''}${s.note ? `<p>${esc(s.note)}</p>` : ''}</div>`).join('');
    inner = `${title}<div class="kp-cd-grid">${svg}<div class="kp-cd-spots">${spots || `<p class="kp-p-sm">${esc(al.cdNoQuote)}</p>`}</div></div><p class="kp-p-sm">${esc(al.cdNote)}</p>`;
  } else if (card.type === 'palimpsest') {
    const al = artifactLabels(lang);
    const layers = card.layers || [];
    const sheets = layers.map((l, idx) => {
      const bodyHtml = idx === 0
        ? esc(l.text)
        : computeTextDiffParts(layers[idx - 1].text, l.text).map(([op, s]) => op === 'del' ? `<span class="kp-pal-del">${esc(s)}</span>` : op === 'ins' ? `<span class="kp-pal-ins">${esc(s)}</span>` : esc(s)).join('');
      return `<div class="kp-pal-sheet"><div class="kp-pal-meta"><span>${esc(l.when || `${al.palVer} ${idx + 1}`)}</span><span>${esc(idx === 0 ? al.palBase : al.palDiff)}</span></div><p class="kp-pal-text">${bodyHtml}</p></div>`;
    }).join('');
    inner = `${title}<div class="kp-pal-all">${sheets}</div>`;
  } else if (card.type === 'marginNotes') {
    const al = artifactLabels(lang);
    const noteItems = (card.notes || []).map(n => `<div class="kp-mn-note">${n.tag ? `<b>${esc(n.tag)}</b>` : ''}<p><small>“${esc(n.span)}”</small> ${esc(n.text)}</p>${n.alt ? `<div class="kp-mn-alt">${esc(al.mnAlt)}：${esc(n.alt)}</div>` : ''}</div>`).join('');
    inner = `${title}<div class="kp-mn-grid"><blockquote class="kp-mn-text">${esc(card.text)}</blockquote><div class="kp-mn-notes">${noteItems}</div></div>`;
  } else if (card.type === 'customDiagram') {
    inner = `${title}<div class="kp-custom-svg">${card.svg}</div>${card.caption ? `<p class="kp-p-sm">${esc(card.caption)}</p>` : ''}`;
  }
  return `<article class="kp-card kp-${tone}${card.type === 'stamp' ? ' kp-stamp' : ''}" data-card-type="${esc(card.type)}">${kicker}${inner}</article>`;
}

export function renderFreeReviewSectionHtml(freeReview, lang = 'zh', opts = {}) {
  const fr = normalizeFreeReview(freeReview);
  if (!fr) return '';
  const esc = escapeHtml;
  const labels = freeReviewLabels(lang);
  if (fr.cards?.length || fr.selfPortrait || fr.memo) {
    const tasteHtml = fr.tasteProfile ? renderPrismaCardStaticHtml({ type: 'tasteProfile', ...fr.tasteProfile }, lang, opts) : '';
    const portraitHtml = fr.selfPortrait ? renderSelfPortraitStaticHtml(fr.selfPortrait, lang, opts) : '';
    const memoHtml = fr.memo ? renderMemoStaticHtml(fr.memo, lang) : '';
    const layout = FREE_LAYOUTS.includes(fr.layout) ? fr.layout : 'editorial';
    const cardsHtml = (fr.cards || []).map(c => renderPrismaCardStaticHtml(c, lang, opts)).join('');
    return `<div class="fr-wrap kp-wrap" data-kp-layout="${esc(layout)}">
      ${fr.title ? `<h3 class="fr-title">${esc(fr.title)}</h3>` : ''}
      ${fr.subtitle ? `<p class="fr-sub">${esc(fr.subtitle)}</p>` : ''}
      ${tasteHtml}
      ${portraitHtml}
      ${cardsHtml ? `<div class="kp-grid kp-layout-${esc(layout)}">${cardsHtml}</div>` : ''}
      ${memoHtml}
      <p class="fr-attr">${esc(aiAttributionText(lang))} · ${esc(labels.exportNote)}</p>
    </div>`;
  }
  const blocksHtml = fr.blocks.map(b => renderFreeBlockHtml(b, lang)).join('');
  const cardHtml = fr.profileCard ? renderFreeBlockHtml({ type: 'profileCard', ...fr.profileCard }, lang) : '';
  return `<div class="fr-wrap">
    ${fr.title ? `<h3 class="fr-title">${esc(fr.title)}</h3>` : ''}
    ${fr.subtitle ? `<p class="fr-sub">${esc(fr.subtitle)}</p>` : ''}
    <div class="fr-body">${blocksHtml}</div>
    ${cardHtml}
    <p class="fr-attr">${esc(aiAttributionText(lang))}</p>
  </div>`;
}
