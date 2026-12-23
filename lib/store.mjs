import fs from 'node:fs/promises';
import { constants, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { renderMeleteReviewHtml } from './review-html-renderer.mjs';
import { buildCoverMeta, normalizeFreeReview, normalizeModelIdentity, selectFreeReviewForExport } from './free-review.mjs';
import { filterMemoryForExport, sanitizeMemoryEdits } from './memory-space.js';
import { normalizePortraitTraits } from './portrait-traits.js';
import { sanitizeGiftSvg } from './ai-letter.js';

let cachedMethods = null;
function loadMethods() {
  if (cachedMethods !== null) return cachedMethods;
  try {
    cachedMethods = JSON.parse(readFileSync(new URL('../lens/methods.json', import.meta.url), 'utf8'));
  } catch {
    cachedMethods = [];
  }
  return cachedMethods;
}

export const DATA = process.env.MELETE_DATA_DIR || path.join(os.homedir(), '.melete', 'magpie');
const safe = id => typeof id === 'string' && /^[a-f0-9-]{16,50}$/.test(id);

async function requireDirectory(dir) {
  if (!(await fs.lstat(dir)).isDirectory()) throw new Error('invalid-data-directory');
}

async function readRegular(file) {
  const handle = await fs.open(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const info = await handle.stat();
    if (!info.isFile() || info.size > 32 * 1024 * 1024) throw new Error('invalid-review-file');
    return { text: await handle.readFile('utf8'), info };
  } finally {
    await handle.close();
  }
}

export async function initData(root = DATA) {
  await fs.mkdir(root, { recursive: true, mode: 0o700 });
  await requireDirectory(root);
  for (const d of ['reviews', 'jobs', 'exports', 'private']) {
    const dir = path.join(root, d);
    await fs.mkdir(dir, { recursive: true, mode: 0o700 });
    await requireDirectory(dir);
  }
}

export async function atomicText(file, content, { replace = true } = {}) {
  await requireDirectory(path.dirname(file));
  const tmp = file + '.' + crypto.randomUUID() + '.tmp';
  try {
    await fs.writeFile(tmp, content, { flag: 'wx', mode: 0o600 });
    if (replace) await fs.rename(tmp, file);
    else await fs.link(tmp, file);
  } finally {
    await fs.rm(tmp, { force: true });
  }
}

export async function atomic(file, data) {
  await atomicText(file, JSON.stringify(data, null, 2));
}

export function defaultAnnualYear(now = new Date()) {
  return now.getMonth() < 2 ? now.getFullYear() - 1 : now.getFullYear();
}

export function normalizeReviewMeta(r) {
  const m = r?.meta || {};
  const sources = Array.isArray(m.sources) && m.sources.length ? [...new Set(m.sources.filter(x => ['dsh', 'codex'].includes(x)))] : (m.source ? [m.source] : ['dsh']);
  const mode = m.mode || (sources.length > 1 ? 'joint' : 'single');
  return {
    ...m,
    source: m.source || sources[0],
    sources,
    mode,
    synthesizer: m.synthesizer || (mode === 'joint' ? sources[0] : m.source || sources[0]),
  };
}

export async function listReviews(root = DATA) {
  await initData(root);
  const files = await fs.readdir(path.join(root, 'reviews'));
  const ids = new Set(files.filter(f => /\.(json|md)$/.test(f)).map(f => f.replace(/\.(json|md)$/, '')));
  const out = [];
  for (const id of ids) {
    if (!safe(id)) continue;
    try {
      const r = await getReview(id, root);
      const meta = normalizeReviewMeta(r);
      out.push({
        id: meta.id || id,
        title: r.title,
        source: meta.source,
        sources: meta.sources,
        mode: meta.mode,
        synthesizer: meta.synthesizer,
        createdAt: meta.createdAt,
        range: meta.range,
        rangeKind: meta.rangeKind || null,
        year: meta.year || null,
        rangeLabel: meta.rangeLabel || '',
        partial: meta.partial,
        format: r.format || 'json',
      });
    } catch {}
  }
  return out.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
}

export async function getReview(id, root = DATA) {
  if (!safe(id)) throw new Error('invalid-id');
  await requireDirectory(root);
  await requireDirectory(path.join(root, 'reviews'));
  const jsonFile = path.join(root, 'reviews', id + '.json');
  try {
    const { text, info } = await readRegular(jsonFile);
    const r = JSON.parse(text);
    if (r && typeof r === 'object' && !Array.isArray(r)) {
      return { ...r, meta: { ...normalizeReviewMeta(r), id, createdAt: Number(r.meta?.createdAt) || info.mtimeMs } };
    }
  } catch (err) {
    if (err?.code !== 'ENOENT' && !(err instanceof SyntaxError)) throw err;
  }
  const mdFile = path.join(root, 'reviews', id + '.md');
  const { text, info } = await readRegular(mdFile);
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  const attrs = Object.fromEntries(
    [...(frontmatter?.[1] || '').matchAll(/^([A-Za-z]+):[^\S\r\n]*(.+)$/gm)]
      .map(([, key, value]) => [key.toLowerCase(), value.trim().replace(/^['"]|['"]$/g, '')]),
  );
  const markdown = text.slice(frontmatter?.[0].length || 0).trim();
  const title = attrs.title || /^# (.+)$/m.exec(markdown)?.[1] || id;
  const parsedCreated = Date.parse(attrs.createdat || attrs.date || '');
  const createdAt = Number.isFinite(parsedCreated) ? parsedCreated : info.mtimeMs;
  const srcs = (attrs.sources || '').replace(/^\[|\]$/g, '').split(',').map(s => s.trim()).filter(s => ['dsh', 'codex'].includes(s));
  const meta = normalizeReviewMeta({
    meta: {
      id,
      createdAt,
      range: attrs.range || '',
      rangeKind: attrs.rangekind || null,
      year: attrs.year ? Number(attrs.year) : null,
      sources: srcs.length ? srcs : ['dsh'],
    },
  });
  return { format: 'markdown', title, markdown, meta };
}

export async function saveReview(review, markdown, root = DATA) {
  await initData(root);
  const id = review?.meta?.id;
  if (!safe(id)) throw new Error('invalid-id');
  const dir = path.join(root, 'reviews');
  const json = path.join(dir, id + '.json');
  if (typeof markdown !== 'string' || !markdown.trim()) {
    await atomic(json, review);
    return;
  }
  const md = path.join(dir, id + '.md');
  for (const destination of [json, md]) {
    const info = await fs.lstat(destination).catch(error => {
      if (error.code !== 'ENOENT') throw error;
      return null;
    });
    if (info && !info.isFile()) throw new Error('invalid-review-file');
  }
  const staged = await fs.mkdtemp(path.join(dir, '.save-'));
  const pendingJson = path.join(staged, 'review.json');
  const pendingMd = path.join(staged, 'review.md');
  try {
    await fs.writeFile(pendingJson, JSON.stringify(review, null, 2), { mode: 0o600 });
    await fs.writeFile(pendingMd, markdown, { mode: 0o600 });
    // Put the recoverable copy in place before publishing the authoritative JSON.
    await fs.rename(pendingMd, md);
    await fs.rename(pendingJson, json);
  } finally {
    await fs.rm(staged, { recursive: true, force: true });
  }
}

export async function deleteReview(id, root = DATA) {
  if (!safe(id)) throw new Error('invalid-id');
  await requireDirectory(root);
  await requireDirectory(path.join(root, 'reviews'));
  await fs.rm(path.join(root, 'reviews', id + '.json'), { force: true });
  await fs.rm(path.join(root, 'reviews', id + '.md'), { force: true });
}

export async function settings(patch, root = DATA) {
  await initData(root);
  const file = path.join(root, 'settings.json');
  const currentYear = new Date().getFullYear();
  let s = {
    language: 'auto',
    style: 'auto',
    theme: 'auto',
    occasionalSwitch: true,
    defaultDays: null,
    rangeKind: 'year',
    year: defaultAnnualYear(),
    days: 7,
    agent: 'dsh',
    agents: null,
    provider: '',
    synthesizer: 'dsh',
    highlightsAndMaxims: true,
    enableFreeReview: true,
    enableAiLetter: true,
    enableMemorySpace: true,
    freeReviewMode: 'balanced',
    lastFreeForms: [],
    isolateSelfObservation: false,
    reduceMotion: false,
    shareIncludeSelf: true,
    shareHideProjects: false,
    shareShowMoments: true,
    shareShowVerifiedSources: true,
    savedMethods: [],
  };
  try {
    const raw = JSON.parse(await fs.readFile(file, 'utf8'));
    s = { ...s, ...raw };
    if (!Object.hasOwn(raw, 'agents') && ['dsh', 'codex'].includes(raw.agent)) s.agents = [raw.agent];
  } catch {}
  if (patch) {
    if (['auto', 'zh', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'ru', 'pt'].includes(patch.language)) s.language = patch.language;
    if (['auto', 'greek', 'chinese', 'babylonian', 'indian', 'egyptian', 'roman', 'maya', 'inca'].includes(patch.style)) s.style = patch.style;
    if (['auto', 'light', 'dark'].includes(patch.theme)) s.theme = patch.theme;
    if (typeof patch.occasionalSwitch === 'boolean') s.occasionalSwitch = patch.occasionalSwitch;
    if (typeof patch.checkUpdatesOnOpen === 'boolean') s.checkUpdatesOnOpen = patch.checkUpdatesOnOpen;
    if (patch.defaultDays === null || [0, 7, 30, 90, 365].includes(patch.defaultDays)) s.defaultDays = patch.defaultDays;
    if (['year', 'days', 'all', 'custom'].includes(patch.rangeKind)) s.rangeKind = patch.rangeKind;
    if (Number.isInteger(Number(patch.year)) && Number(patch.year) >= 2020 && Number(patch.year) <= currentYear) {
      s.year = Number(patch.year);
    }
    if ([7, 30, 90, 365, 0].includes(patch.days)) s.days = patch.days;
    if (['dsh', 'codex'].includes(patch.agent)) s.agent = patch.agent;
    if (Array.isArray(patch.agents)) {
      const next = [...new Set(patch.agents.filter(a => ['dsh', 'codex'].includes(a)))];
      s.agents = next;
      if (next.length) {
        s.agent = next[0];
        if (!next.includes(s.synthesizer)) s.synthesizer = next[0];
      }
    }
    if (typeof patch.provider === 'string' && patch.provider.length <= 160) s.provider = patch.provider;
    if (['dsh', 'codex'].includes(patch.synthesizer)) s.synthesizer = patch.synthesizer;
    if (typeof patch.highlightsAndMaxims === 'boolean') s.highlightsAndMaxims = patch.highlightsAndMaxims;
    if (typeof patch.enableFreeReview === 'boolean') s.enableFreeReview = patch.enableFreeReview;
    if (typeof patch.enableAiLetter === 'boolean') s.enableAiLetter = patch.enableAiLetter;
    if (typeof patch.enableMemorySpace === 'boolean') s.enableMemorySpace = patch.enableMemorySpace;
    if (patch.freeReviewMode === 'balanced' || patch.freeReviewMode === 'flagship') s.freeReviewMode = patch.freeReviewMode;
    if (Array.isArray(patch.lastFreeForms)) {
      s.lastFreeForms = [...new Set(patch.lastFreeForms.filter(id => typeof id === 'string' && /^[a-z0-9_-]{1,32}$/i.test(id)))].slice(0, 4);
    }
    if (typeof patch.isolateSelfObservation === 'boolean') s.isolateSelfObservation = patch.isolateSelfObservation;
    if (typeof patch.reduceMotion === 'boolean') s.reduceMotion = patch.reduceMotion;
    if (typeof patch.shareIncludeSelf === 'boolean') s.shareIncludeSelf = patch.shareIncludeSelf;
    if (typeof patch.shareHideProjects === 'boolean') s.shareHideProjects = patch.shareHideProjects;
    if (typeof patch.shareShowMoments === 'boolean') s.shareShowMoments = patch.shareShowMoments;
    if (typeof patch.shareShowVerifiedSources === 'boolean') s.shareShowVerifiedSources = patch.shareShowVerifiedSources;
    if (Array.isArray(patch.savedMethods)) {
      s.savedMethods = [...new Set(patch.savedMethods.filter(id => typeof id === 'string' && /^[a-z0-9-]{1,80}$/i.test(id)))].slice(0, 300);
    }
    await atomic(file, s);
  }
  return s;
}

export const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const IGNORED_PROJECTS = new Set(['', '?', '未知项目', '未命名项目', 'unknown']);

function isPrivateCard(m) {
  const markers = [m?.dimension, m?.domain, m?.code, m?.title];
  return markers.some(v => typeof v === 'string' &&
    (/^(?:I(?:[1-6](?:\.\d+)?)?(?:$|[^A-Z0-9])|inner(?:$|[^a-z])|self(?:[-_ ]?(?:observation|reflection))?(?:$|[^a-z]))/i.test(v.trim()) ||
     /自我观察|写给你自己的信|本心|健康与心理提示/.test(v)));
}

function collectProjects(r, cards = []) {
  const projs = new Set();
  if (!r) return projs;
  if (r.meta?.project) projs.add(String(r.meta.project).trim());
  for (const p of (r.meta?.projects || [])) if (p) projs.add(String(p).trim());
  for (const p of (r.meta?.shareStats?.projects || [])) if (p) projs.add(String(p).trim());
  for (const s of (r.meta?.coverage?.sessions || [])) if (s?.project) projs.add(String(s.project).trim());
  for (const c of cards) {
    for (const e of (c?.evidence || [])) {
      if (e?.project) projs.add(String(e.project).trim());
    }
  }
  return new Set([...projs].filter(p => p.length >= 2 && !IGNORED_PROJECTS.has(p)));
}

function replaceProjectsSmoothly(text, projects = [], lang = 'zh') {
  if (typeof text !== 'string' || !text) return ''
  const isCjkPlaceholder = /^(?:zh|ja)/i.test(String(lang || 'zh'))
  const placeholder = isCjkPlaceholder ? '某项目' : 'a project'

  const uniqueProjects = [...new Set(
    [...(projects || [])].map(p => String(p || '').trim()).filter(p => p.length >= 2 && !IGNORED_PROJECTS.has(p) && p !== placeholder),
  )].sort((a, b) => b.length - a.length)

  const withKnownNames = uniqueProjects.length ? replaceKnownNames(text, uniqueProjects, placeholder) : text
  return withKnownNames.replace(/([在和与及对把从到给])(?:(?![在和与及对把从到给的了里中])\p{Script=Han}){2,10}(?:项目|工程|计划|工作区|研究中心)(?=[中里内])/gu, (_, prefix) =>
    prefix + placeholder)
}

function replaceKnownNames(text, uniqueProjects, placeholder) {
  const names = uniqueProjects.map(name => {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const left = /^[A-Za-z0-9_]/.test(name) ? '(?<![A-Za-z0-9_])' : ''
    const right = /[A-Za-z0-9_]$/.test(name) ? '(?![A-Za-z0-9_])' : ''
    return left + escaped + right
  }).join('|')
  const quoted = ['「」', '“”', '""'].map(([left, right]) => left + '(?:' + names + ')' + right)
  return text.replace(new RegExp([...quoted, names].join('|'), 'gi'), placeholder)
}

export function sanitizeExportText(s, { excerpts = new Set(), projects = null, hideProjects = false, lang = 'zh' } = {}) {
  if (typeof s !== 'string') return '';
  let out = s;
  for (const q of excerpts) if (q && q.length >= 8) out = out.replaceAll(q, '');
  out = out
    .replace(/\b(?:Bearer|Basic)\s+[A-Za-z0-9._+/=-]+/gi, '')
    .replace(/\b(?:sk|pk|ghp|gho|xox[abp])[-_][A-Za-z0-9_-]{10,}\b/g, '')
    .replace(/\b(?:api[_-]?key|access[_-]?token|password|secret)\s*["']?\s*[:=]\s*(?:"[^"]*"|'[^']*'|[^\s,;]+)/gi, '')
    .replace(/\[(?:邮箱|电话|密钥|长串|项目|出处|密码|私密|token|key|secret)[^\]]*\]/gi, '')
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '')
    .replace(/(?<!\d)(?:\+?\d{1,4}[-.\s]?)?(?:\(?\d{2,4}\)?[-.\s]?)?\d{3,4}[-.\s]?\d{3,5}\b/g, '')
    .replace(/\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/gi, '')
    .replace(/\b[0-9a-f]{6,}\b/gi, '')
    .replace(/#\d+\b/g, '')
    .replace(/(?:[A-Za-z]:)?[\/\\~](?:[^\s\/\\:*?"<>|\r\n]+[\/\\])+[^\s\/\\:*?"<>|\r\n]*/g, '');
  if (hideProjects) {
    out = replaceProjectsSmoothly(out, projects, lang);
  }
  return out.replace(/\s+/g, ' ').trim();
}

function exportSourceNames(review) {
  const stats = review.meta?.shareStats?.models || review.meta?.stats?.models || []
  const events = (review.ai_side?.mirrors || []).flatMap(card => card.evidence || [])
  return [...new Set(['DSH', 'Codex', 'Antigravity', 'DeepSeek', 'Claude', 'Gemini', 'WorkBuddy',
    ...stats, review.meta?.by, review.meta?.model,
    ...events.flatMap(e => [e.identity?.model, e.identity?.agent, ...(e.identity?.timeline || []).map(item => item.model)]),
  ].flatMap(value => typeof value === 'string' ? [value, ...value.split('/')] : []).filter(value => value.length >= 2))]
    .sort((a, b) => b.length - a.length)
}

function withoutSourceNames(value, names) {
  if (typeof value !== 'string') return ''
  return names.reduce((text, name) => {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const left = /^\w/.test(name) ? '(?<![A-Za-z0-9_])' : ''
    const right = /\w$/.test(name) ? '(?![A-Za-z0-9_])' : ''
    return text.replace(new RegExp(left + escaped + right, 'gi'), 'AI')
  }, value.replace(/(?<![A-Za-z0-9])(?:gpt|o[134]|gemini|claude|deepseek|codex|grok|qwen|llama|mistral)[._-][a-z0-9]+(?:[._-][a-z0-9]+)*/gi, 'AI'))
}

function verifiedSourceLabels(card) {
  return [...new Set((card.evidence || []).flatMap(e => {
    const info = e.identity
    if (!info || !['event', 'request'].includes(info.basis) || (!info.model && !info.agent) || e.who === 'user') return []
    return [[info.host || ({ dsh: 'DSH', codex: 'Codex' })[e.source], info.agent, info.model].filter(Boolean).join(' · ')]
  }))]
}

const EXPORT_I18N = {
  zh: {
    title: 'Melete 复盘',
    H: ['你的用法', '你怎样把事交给 AI、怎样拍板与留白', '优化建议'],
    A: ['AI 的表现', '它是否诚实、守分寸、能止损、听劝', '风险防范'],
    S: ['社会互动', '你们一起产出的东西，怎样走向他人与世界', '外部应对'],
    noteNamed: '由你选用的 AI 生成的个人复盘。名称仅标明对应记录的来源，观察限于所选会话。Melete 独立整理，所提及的厂商未审核或背书。',
    noteAnon: '由你选用的 AI 生成的个人复盘，基于分享者选定的会话。',
  },
  en: {
    title: 'Melete Review',
    H: ['How you use AI', 'How you steer, verify, and collaborate', 'Ways to improve'],
    A: ['How AI performed', 'Delivery, honesty, boundaries, and steering', 'Risk prevention'],
    S: ['Social interaction', 'How your joint work meets other people', 'Working with others'],
    noteNamed: 'Generated by the AI you chose. Names identify the cited sources. Observations are limited to the selected sessions. Prepared independently by Melete, without review or endorsement by the providers named.',
    noteAnon: 'Generated by the AI you chose, based on selected sessions.',
  },
  ja: {
    title: 'Melete 感想戦',
    H: ['あなたの使い方', 'AI への任せ方、判断、余白の取り方', '改善のヒント'],
    A: ['AI の振る舞い', '誠実さ、節度、歯止め、軌道修正', 'リスク対策'],
    S: ['社会との関わり', 'AI と作ったものが外の世界へどう届くか', '外向きの協働'],
    noteNamed: '選択した AI によって生成された個人の振り返りです。記載の名称は出典の識別のみで、各提供元による審査や推奨を意味しません。',
    noteAnon: '選択された会話に基づき、選択した AI によって生成された個人振り返りです。',
  },
  ko: {
    title: 'Melete 복기',
    H: ['당신의 사용법', 'AI에게 일을 맡기고 결정하며 여백을 두는 방식', '작업 개선 제안'],
    A: ['AI의 모습', '정직함, 선 지키기, 멈춤, 피드백 수용', '위험 대비'],
    S: ['사회적 상호작용', 'AI와 만든 결과물이 바깥세상과 만나는 방식', '대외 협업'],
    noteNamed: '선택한 AI가 생성한 개인 복기입니다. 표기된 이름은 출처 식별용이며 해당 제공사의 검토나 보증을 뜻하지 않습니다.',
    noteAnon: '선택한 대화를 바탕으로 선택한 AI가 생성한 개인 복기입니다.',
  },
  es: {
    title: 'Melete Análisis',
    H: ['Cómo usas la IA', 'Cómo diriges, verificas y colaboras', 'Sugerencias de flujo'],
    A: ['Desempeño de la IA', 'Entrega, honestidad, límites y respuesta', 'Riesgos y resguardos'],
    S: ['Interacción social', 'Cómo llega a otros lo que produces con la IA', 'Colaboración externa'],
    noteNamed: 'Generado por la IA que elegiste. Los nombres solo identifican las fuentes citadas, sin revisión ni respaldo de los proveedores.',
    noteAnon: 'Generado por la IA que elegiste sobre las sesiones seleccionadas.',
  },
  fr: {
    title: 'Melete Débrief',
    H: ['Votre usage de l’IA', 'Comment vous orientez, vérifiez et collaborez', 'Pistes d’amélioration'],
    A: ['Comportement de l’IA', 'Fiabilité, honnêteté, limites et écoute', 'Risques et garde-fous'],
    S: ['Interaction sociale', 'Comment vos productions rencontrent le monde', 'Collaboration externe'],
    noteNamed: 'Généré par l’IA que vous avez choisie. Les noms identifient uniquement les sources citées, sans validation des fournisseurs.',
    noteAnon: 'Généré par l’IA que vous avez choisie à partir des sessions sélectionnées.',
  },
  de: {
    title: 'Melete Nachlese',
    H: ['Deine KI-Nutzung', 'Wie du steuerst, prüfst und zusammenarbeitest', 'Ablauf-Hinweise'],
    A: ['Verhalten der KI', 'Lieferung, Ehrlichkeit, Grenzen und Korrektur', 'Risiken & Leitplanken'],
    S: ['Gesellschaftliche Wirkung', 'Wie gemeinsame Ergebnisse nach außen wirken', 'Zusammenarbeit nach außen'],
    noteNamed: 'Erstellt von der von dir gewählten KI. Namen benennen nur die zitierten Quellen ohne Prüfung oder Empfehlung der Anbieter.',
    noteAnon: 'Erstellt von der von dir gewählten KI auf Basis ausgewählter Sitzungen.',
  },
  ru: {
    title: 'Melete Разбор',
    H: ['Как вы работаете с ИИ', 'Как вы направляете, проверяете и сотрудничаете', 'Рекомендации'],
    A: ['Поведение ИИ', 'Честность, границы, точность и реакция на правки', 'Риски и защита'],
    S: ['Взаимодействие с миром', 'Как совместные результаты выходят к другим людям', 'Внешняя работа'],
    noteNamed: 'Создано выбранным вами ИИ. Названия указывают лишь на источники без проверки или одобрения провайдеров.',
    noteAnon: 'Создано выбранным вами ИИ по выбранным сессиям.',
  },
  pt: {
    title: 'Melete Análise',
    H: ['Como você usa a IA', 'Como você conduz, verifica e colabora', 'Sugestões de fluxo'],
    A: ['Desempenho da IA', 'Entrega, honestidade, limites e ajustes', 'Riscos e cuidados'],
    S: ['Interação social', 'Como o que vocês produzem alcança outras pessoas', 'Colaboração externa'],
    noteNamed: 'Gerado pela IA que você escolheu. Os nomes identificam apenas as fontes citadas, sem revisão ou endosso dos provedores.',
    noteAnon: 'Gerado pela IA que você escolheu com base nas sessões selecionadas.',
  },
};

function exportDict(lang) {
  const code = String(lang || 'en').slice(0, 2).toLowerCase();
  return EXPORT_I18N[code] || EXPORT_I18N.en;
}

function sourceExportNote(lang, named) {
  const d = exportDict(lang);
  return named ? d.noteNamed : d.noteAnon;
}

export async function updateReviewStatue(id, statueId, root = DATA) {
  if (!safe(id) || typeof statueId !== 'string' || !/^[a-z0-9-]{2,64}$/.test(statueId)) throw new Error('invalid-input');
  const file = path.join(root, 'reviews', `${id}.json`);
  const { text } = await readRegular(file);
  const data = JSON.parse(text);
  data.statueId = statueId;
  await atomic(file, data);
  return data;
}

export async function updateReviewMemoryEdits(id, rawEdits, root = DATA) {
  if (!safe(id)) throw new Error('invalid-input');
  const file = path.join(root, 'reviews', `${id}.json`);
  const { text } = await readRegular(file);
  const data = JSON.parse(text);
  const memoryEdits = sanitizeMemoryEdits(rawEdits);
  data.memoryEdits = memoryEdits;
  await atomic(file, data);
  return memoryEdits;
}

export async function updateReviewMemory(id, memory, root = DATA) {
  if (!safe(id) || !memory || typeof memory !== 'object') throw new Error('invalid-input');
  const file = path.join(root, 'reviews', `${id}.json`);
  const { text } = await readRegular(file);
  const data = JSON.parse(text);
  data.memory = memory;
  await atomic(file, data);
  return memory;
}

export async function updateReviewAiLetter(id, aiLetter, root = DATA) {
  if (!safe(id) || !aiLetter || typeof aiLetter !== 'object') throw new Error('invalid-input');
  const file = path.join(root, 'reviews', `${id}.json`);
  const { text } = await readRegular(file);
  const data = JSON.parse(text);
  data.aiLetter = aiLetter;
  await atomic(file, data);
  return aiLetter;
}

export function exportHtml(r, { hideProjects = false, showVerifiedSources = false, includeSelf = true, style = '', sculpturePng = '' } = {}) {
  const meta = normalizeReviewMeta(r);
  const candidates = [
    ...(r.mirrors || []),
    ...(r.ai_side?.mirrors || []),
    ...(r.society || []),
    ...Object.values(r.tooling || {}).filter(Boolean),
  ];
  const publicCards = candidates.filter(m => m && !isPrivateCard(m));
  const privateCards = [
    ...(Array.isArray(r.self) ? r.self : []),
    ...(Array.isArray(r.inner) ? r.inner : []),
    ...candidates.filter(m => m && isPrivateCard(m)),
  ].filter(card => card && typeof card === 'object');
  const privateLetter = typeof r.self_letter === 'string' ? r.self_letter.trim() : '';
  const projs = collectProjects(r, [...publicCards, ...privateCards]);
  const excerpts = new Set([
    ...publicCards,
    ...privateCards,
  ].flatMap(m => (m.evidence || []).map(e => e.quote)).filter(q => typeof q === 'string' && q.length >= 8));
  if (!includeSelf && privateLetter) {
    for (const part of privateLetter.split(/[\r\n。！？!?]+/).map(s => s.trim()).filter(s => s.length >= 8)) {
      excerpts.add(part);
    }
  }
  const lang = meta.language || meta.lang || 'zh';
  const d = exportDict(lang);
  const sourceNames = exportSourceNames(r);
  const cleanText = v => withoutSourceNames(sanitizeExportText(v, { excerpts, projects: projs, hideProjects, lang }), sourceNames);
  const canUseSummary = includeSelf || meta.schema === 'melete.magpie.review@2' || meta.generation?.stages === 2 || !(privateCards.length || privateLetter ||
    [r.self, r.inner, r.self_letter].some(g => g && !Array.isArray(g)));

  const mapCard = m => {
    const names = showVerifiedSources && /^A[1-5]/.test(m.dimension || '') ? verifiedSourceLabels(m) : [];
    const hasEvent = Boolean(m.eventTitle && typeof m.body === 'string' && m.body.startsWith(m.eventTitle + '\n\n'));
    const eventTitle = hasEvent ? cleanText(m.eventTitle) : '';
    const body = hasEvent
      ? [eventTitle, ...m.body.slice(m.eventTitle.length + 2).split(/\r?\n[ \t]*\r?\n/).map(cleanText)].filter(Boolean).join('\n\n')
      : cleanText(m.body || '');
    return {
      dimension: cleanText(m.dimension || ''),
      title: cleanText(m.title || ''),
      ...(hasEvent ? { eventTitle } : {}),
      body,
      mechanism: cleanText(m.mechanism || ''),
      judgment: cleanText(m.judgment || ''),
      counterHypothesis: cleanText(m.counterHypothesis || ''),
      source: names.map(name => sanitizeExportText(name, { excerpts, projects: projs, hideProjects, lang })).filter(Boolean).join(' / '),
      ask: cleanText(m.ask || ''),
      readings: (m.readings || []).map(t => ({ text: cleanText(t.text || '') })).filter(t => t.text),
      glossary: (m.glossary || []).map(g => ({ term: cleanText(g.term || ''), definition: cleanText(g.definition || '') })).filter(g => g.term && g.definition),
    };
  };

  const hCards = [...(r.mirrors || []), r.tooling?.human].filter(m => m && !isPrivateCard(m)).map(mapCard);
  const aCards = [...(r.ai_side?.mirrors || []), r.tooling?.ai].filter(m => m && !isPrivateCard(m)).map(mapCard);
  const sCards = [...(r.society || []), r.tooling?.society].filter(m => m && !isPrivateCard(m)).map(mapCard);
  const mapAdvice = d => (r.advice?.[d] || []).map(a => ({ title: cleanText(a.title || ''), body: cleanText(a.body || '') })).filter(a => a.title || a.body);

  const domains = [
    {
      id: 'H', name: d.H[0], sub: d.H[1], adviceTitle: d.H[2],
      cards: hCards, advice: mapAdvice('H'),
      question: cleanText(r.chapterQuestions?.H || ''),
    },
    {
      id: 'A', name: d.A[0], sub: d.A[1], adviceTitle: d.A[2],
      cards: aCards, advice: mapAdvice('A'),
      noteToAi: cleanText(r.ai_side?.note_to_ai || ''),
      question: cleanText(r.chapterQuestions?.A || ''),
    },
    {
      id: 'S', name: d.S[0], sub: d.S[1], adviceTitle: d.S[2],
      cards: sCards, advice: mapAdvice('S'),
      question: cleanText(r.chapterQuestions?.S || ''),
    },
  ];

  const titleText = canUseSummary ? cleanText(r.title || '') : d.title;
  const rangeLabel = meta.rangeLabel || (typeof meta.range === 'string' ? meta.range : '');
  const monthlyPulse = Array.isArray(meta.rhythmDetail?.monthly_intensity) ? meta.rhythmDetail.monthly_intensity : [];
  const anchorTime = cleanText(meta.rhythmDetail?.anchor_moment || '');

  const experiments = meta.intention && Array.isArray(r.experiments)
    ? r.experiments.filter(e => e?.try).map(e => ({ try: cleanText(e.try), why: cleanText(e.why || ''), check: cleanText(e.check || '') }))
    : [];
  const recentUpdate = r.recentUpdate ? {
    year: r.recentUpdate.year,
    title: cleanText(r.recentUpdate.title || ''),
    range: /^\d{4}-\d{2}-\d{2} ~ \d{4}-\d{2}-\d{2}$/.test(r.recentUpdate.range || '') ? r.recentUpdate.range : cleanText(r.recentUpdate.range || ''),
    summary: cleanText(r.recentUpdate.summary || ''),
    stats: r.recentUpdate.stats || null,
  } : null;

  const selfAdviceParts = [
    ...mapAdvice('I').map(a => [a.title, a.body].filter(Boolean).join('：')),
    ...(privateLetter ? [cleanText(privateLetter)] : []),
  ].filter(Boolean);
  const selfCards = includeSelf ? privateCards.map(mapCard) : [];
  const selfQuestion = includeSelf ? cleanText(r.chapterQuestions?.I || '') : '';
  const selfDomain = includeSelf && (selfCards.length || selfAdviceParts.length || selfQuestion)
    ? {
        cards: selfCards,
        adviceText: selfAdviceParts.join('\n\n'),
        question: selfQuestion,
      }
    : null;
  const methodIdeas = (Array.isArray(r.methodIdeas) ? r.methodIdeas : []).map(idea => ({
    name: cleanText(idea?.name || ''),
    why: cleanText(idea?.why || ''),
    try: cleanText(idea?.try || ''),
    url: /^https?:\/\//i.test(String(idea?.url || '')) ? String(idea.url).slice(0, 600) : '',
  })).filter(idea => idea.name && idea.why);

  const cover = buildCoverMeta(r, lang);
  const selectedFree = selectFreeReviewForExport(r, { includeSelf });
  const freeReview = selectedFree ? normalizeFreeReview(selectedFree, cleanText) : null;
  if (freeReview?.selfPortrait && selectedFree?.selfPortrait?.modelIdentity) {
    const rawId = selectedFree.selfPortrait.modelIdentity;
    if (showVerifiedSources) {
      const preserved = normalizeModelIdentity(rawId, s => sanitizeExportText(s, { excerpts: new Set(), projects: projs, hideProjects, lang }));
      if (preserved) freeReview.selfPortrait.modelIdentity = preserved;
    } else {
      const minimal = normalizeModelIdentity({
        ...(rawId.generatedAt ? { generatedAt: rawId.generatedAt } : {}),
        ...(rawId.writerRole ? { writerRole: rawId.writerRole } : {}),
        basis: 'unknown',
      });
      if (minimal) freeReview.selfPortrait.modelIdentity = minimal;
      else delete freeReview.selfPortrait.modelIdentity;
    }
  }

  const rawMemory = filterMemoryForExport(r, { includeSelf });
  const memorySpace = rawMemory ? {
    source: rawMemory.source,
    headline: (canUseSummary || rawMemory.source === 'curated') ? cleanText(rawMemory.headline || '') : '',
    lead: (canUseSummary || rawMemory.source === 'curated') ? cleanText(rawMemory.lead || '') : '',
    threads: (rawMemory.threads || []).map(th => ({
      title: cleanText(th.title || ''), span: cleanText(th.span || ''), status: cleanText(th.status || ''),
      summary: cleanText(th.summary || ''), pinned: Boolean(th.pinned),
      userNote: includeSelf ? cleanText(th.userNote || '') : '',
      beats: (th.beats || []).map(b => ({ date: cleanText(b.date || ''), label: cleanText(b.label || ''), note: cleanText(b.note || ''), evidence: (b.evidence || []).slice(0, 1).map(e => ({ quote: cleanText(e?.quote || ''), where: cleanText(e?.where || '') })).filter(e => e.quote) })),
    })).filter(th => th.title),
    drawers: (rawMemory.drawers || []).map(dr => ({
      title: cleanText(dr.title || ''), span: cleanText(dr.span || ''), status: cleanText(dr.status || ''),
      summary: cleanText(dr.summary || ''), outcome: cleanText(dr.outcome || ''), pinned: Boolean(dr.pinned),
      userNote: includeSelf ? cleanText(dr.userNote || '') : '',
      evidence: (dr.evidence || []).slice(0, 1).map(e => ({ quote: cleanText(e?.quote || ''), where: cleanText(e?.where || '') })).filter(e => e.quote),
    })).filter(dr => dr.title),
    scraps: (rawMemory.scraps || []).map(sc => ({
      title: cleanText(sc.title || ''), note: cleanText(sc.note || ''), kind: cleanText(sc.kind || ''), date: cleanText(sc.date || ''),
      userNote: includeSelf ? cleanText(sc.userNote || '') : '',
      evidence: (sc.evidence || []).slice(0, 1).map(e => ({ quote: cleanText(e?.quote || ''), where: cleanText(e?.where || '') })).filter(e => e.quote),
    })).filter(sc => sc.title || sc.note),
    openEnds: (rawMemory.openEnds || []).map(oe => ({
      title: cleanText(oe.title || ''), where: cleanText(oe.where || ''), note: cleanText(oe.note || ''),
      userNote: includeSelf ? cleanText(oe.userNote || '') : '',
    })).filter(oe => oe.title),
  } : null;
  const rawLetter = r.aiLetter && typeof r.aiLetter === 'object' ? r.aiLetter : null;
  const canIncludeLetter = Boolean(rawLetter && (includeSelf || rawLetter.scope === 'public'));
  const aiLetter = canIncludeLetter ? {
    scope: rawLetter.scope === 'public' ? 'public' : 'full',
    title: cleanText(rawLetter.title || ''), dateLine: cleanText(rawLetter.dateLine || ''),
    toneTag: cleanText(rawLetter.toneTag || ''), salutation: cleanText(rawLetter.salutation || ''),
    blocks: (Array.isArray(rawLetter.blocks) ? rawLetter.blocks : []).map(b => {
      if (!b || typeof b !== 'object') return null;
      if (b.kind === 'divider') return { kind: 'divider' };
      if (b.kind === 'list') return { kind: 'list', items: (b.items || []).map(s => cleanText(s)).filter(Boolean) };
      if (b.kind === 'quote') return { kind: 'quote', text: cleanText(b.text || ''), note: cleanText(b.note || '') };
      return { kind: ['h', 'aside'].includes(b.kind) ? b.kind : 'p', text: cleanText(b.text || '') };
    }).filter(Boolean),
    closingQuestion: cleanText(rawLetter.closingQuestion || ''),
    signoff: cleanText(rawLetter.signoff || ''),
    ps: cleanText(rawLetter.ps || ''),
    highlights: (rawLetter.highlights || []).map(h => ({ phrase: cleanText(h?.phrase || ''), quote: cleanText(h?.quote || ''), where: cleanText(h?.where || ''), alt: cleanText(h?.alt || '') })).filter(h => h.quote),
    gifts: (Array.isArray(rawLetter.gifts) ? rawLetter.gifts : []).map(g => {
      const svg = sanitizeGiftSvg(g?.svg || '');
      const name = cleanText(g?.name || '');
      const why = cleanText(g?.why || '');
      const quotePhrase = cleanText(g?.quotePhrase || '');
      return (name && why && svg) ? { name, why, ...(quotePhrase ? { quotePhrase } : {}), svg } : null;
    }).filter(Boolean).slice(0, 4),
    colophon: rawLetter.colophon && showVerifiedSources ? normalizeModelIdentity(rawLetter.colophon, s => sanitizeExportText(s, { excerpts: new Set(), projects: projs, hideProjects, lang })) : null,
  } : null;
  const portraitPlacards = includeSelf
    ? (Array.isArray(r.portraitTraits) && r.portraitTraits.length
        ? normalizePortraitTraits(r.portraitTraits, ev => (Array.isArray(ev) ? ev : []), s => String(s || '').trim())
        : privateCards.slice(0, 8).map((c, i) => ({
            slot: ['aura', 'taste', 'tell', 'taboo', 'power', 'element', 'compass', 'omen'][i % 8],
            badge: '',
            title: String(c.title || '').trim(),
            blurb: String(c.judgment || c.eventTitle || '').trim().slice(0, 64),
            altRead: String(c.counterHypothesis || '').trim().slice(0, 64),
            hasHealthCue: false,
            evidence: Array.isArray(c.evidence) ? c.evidence : [],
          }))
      ).map(p => ({
        slot: p.slot, badge: cleanText(p.badge || ''), title: cleanText(p.title || ''), blurb: cleanText(p.blurb || ''),
        altRead: cleanText(p.altRead || ''), hasHealthCue: Boolean(p.hasHealthCue),
        evidence: (p.evidence || []).slice(0, 1).map(e => ({ quote: cleanText(e?.quote || ''), where: cleanText(e?.where || '') })).filter(e => e.quote),
      }))
    : [];
  const safeSculpturePng = (typeof sculpturePng === 'string' && sculpturePng.length <= 1_600_000 && /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(sculpturePng)) ? sculpturePng : '';

  return renderMeleteReviewHtml({
    lang,
    style: style || meta.style || '',
    title: titleText,
    range: cover.subtitleDate || cleanText(rangeLabel),
    prelude: canUseSummary ? cleanText(r.prelude || '') : '',
    coda: canUseSummary ? cleanText(r.coda || '') : '',
    question: canUseSummary ? cleanText(r.question || '') : '',
    monthlyPulse,
    anchorTime,
    memorySpace,
    aiLetter,
    portraitPlacards,
    sculpturePng: safeSculpturePng,
    domains,
    selfDomain,
    freeReview,
    showVerifiedSources,
    experiments,
    recentUpdate,
    methods: loadMethods(),
    methodIdeas,
    footerNote: `Melete · ${cover.subtitleDate || new Date(meta.createdAt).toLocaleDateString()} · ${sourceExportNote(lang, showVerifiedSources)}`,
    promoFooterYear: cover.footerYear,
  });
}
