import fs from 'node:fs/promises';
import { constants } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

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
    isolateSelfObservation: false,
    reduceMotion: false,
  };
  try {
    const raw = JSON.parse(await fs.readFile(file, 'utf8'));
    s = { ...s, ...raw };
    if (!Object.hasOwn(raw, 'agents') && ['dsh', 'codex'].includes(raw.agent)) s.agents = [raw.agent];
  } catch {}
  if (patch) {
    if (['auto', 'zh', 'en', 'ja', 'es', 'fr', 'de', 'ru', 'pt'].includes(patch.language)) s.language = patch.language;
    if (['auto', 'greek', 'chinese', 'babylonian', 'indian', 'egyptian', 'roman', 'maya', 'inca'].includes(patch.style)) s.style = patch.style;
    if (['auto', 'light', 'dark'].includes(patch.theme)) s.theme = patch.theme;
    if (typeof patch.occasionalSwitch === 'boolean') s.occasionalSwitch = patch.occasionalSwitch;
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
    if (typeof patch.isolateSelfObservation === 'boolean') s.isolateSelfObservation = patch.isolateSelfObservation;
    if (typeof patch.reduceMotion === 'boolean') s.reduceMotion = patch.reduceMotion;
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

function sourceExportNote(zh, named) {
  return named
    ? (zh ? 'AI 生成的个人复盘。名称仅标明对应记录的来源，观察限于所选会话。Melete 独立整理，所提及的厂商未审核或背书。' : 'AI-generated personal review. Names identify the cited sources. Observations are limited to the selected sessions. Prepared independently by Melete, without review or endorsement by the providers named.')
    : (zh ? 'AI 生成的个人复盘，基于分享者选定的会话。' : 'AI-generated personal review of selected sessions.')
}

export function exportHtml(r, { hideProjects = false, showVerifiedSources = false } = {}) {
  const meta = normalizeReviewMeta(r);
  const h = escapeHtml;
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
  ];
  const projs = collectProjects(r, [...publicCards, ...privateCards]);
  const excerpts = new Set([
    ...publicCards,
    ...privateCards,
  ].flatMap(m => (m.evidence || []).map(e => e.quote)).filter(q => typeof q === 'string' && q.length >= 8));
  const lang = meta.language || meta.lang || 'zh';
  const isEn = lang === 'en';
  const sourceNames = exportSourceNames(r);
  const clean = v => h(sanitizeExportText(withoutSourceNames(v, sourceNames), { excerpts, projects: projs, hideProjects, lang }));
  const canUseSummary = meta.schema === 'melete.magpie.review@2' || meta.generation?.stages === 2 || !(privateCards.length ||
    [r.self, r.inner, r.self_letter].some(g => g && !Array.isArray(g)));

  const adviceCards = ['H', 'A', 'S'].flatMap(d => (r.advice?.[d] || []).map(a =>
    `<article class="card"><div class="kicker">${h(d === 'H' ? (isEn ? 'Ways to improve' : '优化建议') : d === 'A' ? (isEn ? 'Risk prevention' : '风险防范') : (isEn ? 'Working with others' : '外部应对'))}</div>${a.title ? `<h3>${clean(a.title)}</h3>` : ''}<p>${clean(a.body)}</p></article>`)).join('');
  const titleText = canUseSummary ? clean(r.title) : (isEn ? 'Melete Review' : 'Melete 复盘');
  const preludeHtml = canUseSummary && r.prelude ? `<p class="prelude">${clean(r.prelude)}</p>` : '';
  const questionHtml = canUseSummary && r.question ? `<article class="card question-card"><div class="kicker">${isEn ? 'Open question' : '收束问题'}</div><p>${clean(r.question)}</p></article>` : '';
  const codaHtml = canUseSummary && r.coda ? `<p class="coda">${clean(r.coda)}</p>` : '';

  return `<!doctype html><html lang="${isEn ? 'en' : 'zh'}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${titleText}</title><style>:root{--bg:#f5f4f0;--card:#ffffff;--ink:#282824;--sub:#66625c;--line:rgba(0,0,0,0.08);--ac:#526b62}@media(prefers-color-scheme:dark){:root{--bg:#181a1b;--card:#212426;--ink:#eceae4;--sub:#a39f96;--line:rgba(255,255,255,0.1);--ac:#7ca395}}*{box-sizing:border-box}body{font:16px/1.8 system-ui,-apple-system,sans-serif;margin:32px auto;padding:0 20px;max-width:720px;background:var(--bg);color:var(--ink)}header{margin-bottom:28px;border-bottom:1px solid var(--line);padding-bottom:20px}article,.card{overflow-wrap:anywhere;background:var(--card);border:1px solid var(--line);padding:24px;border-radius:14px;margin:16px 0}h1{font-size:28px;margin:0 0 12px}h2{font-size:20px;margin:0 0 8px}h3{font-size:17px;margin:0 0 8px}.kicker{font-size:12px;color:var(--ac);margin-bottom:6px}.prelude,.coda{color:var(--sub)}.question-card{text-align:center}.q{margin:12px 0 0;padding:10px 14px;border-left:3px solid var(--ac)}footer{font-size:12px;color:var(--sub);margin-top:28px;text-align:center}</style></head><body><header><div class="kicker">MELETE</div><h1>${titleText}</h1>${preludeHtml}</header>${publicCards.map(m => `<article><div class="kicker">${clean(m.dimension || '')}</div><h2>${clean(m.title)}</h2><p>${clean(m.body)}</p>${showVerifiedSources && /^A[1-5]/.test(m.dimension || '') ? `<p class="kicker">${h(verifiedSourceLabels(m).join(' / '))}</p>` : ''}${m.mechanism ? `<p><b>${isEn ? 'Mechanism: ' : '深层机制：'}</b>${clean(m.mechanism)}</p>` : ''}${(m.glossary || []).map(g => `<p><b>${clean(g.term)}</b> ${clean(g.definition)}</p>`).join('')}${m.judgment ? `<p><b>${isEn ? 'Primary view: ' : '主判断：'}</b>${clean(m.judgment)}</p>` : ''}${m.counterHypothesis ? `<p><b>${isEn ? 'Alternative: ' : '反方假设：'}</b>${clean(m.counterHypothesis)}</p>` : ''}${m.ask ? `<blockquote class="q">${clean(m.ask)}</blockquote>` : ''}${(m.readings || []).map(t => `<p>${clean(t.text)}</p>`).join('')}</article>`).join('')}${adviceCards}${questionHtml}${codaHtml}<footer>Melete · ${h(new Date(meta.createdAt).toLocaleDateString())} · ${h(sourceExportNote(!isEn, showVerifiedSources))}</footer></body></html>`;
}
