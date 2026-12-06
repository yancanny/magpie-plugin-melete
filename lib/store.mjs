import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

export const DATA = process.env.MELETE_DATA_DIR || path.join(os.homedir(), '.melete', 'magpie');
const safe = id => typeof id === 'string' && /^[a-f0-9-]{16,50}$/.test(id);

export async function initData(root = DATA) {
  await fs.mkdir(root, { recursive: true, mode: 0o700 });
  for (const d of ['reviews', 'jobs', 'exports', 'private']) {
    await fs.mkdir(path.join(root, d), { recursive: true, mode: 0o700 });
  }
}

export async function atomic(file, data) {
  const tmp = file + '.' + crypto.randomUUID() + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), { mode: 0o600 });
  await fs.rename(tmp, file);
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
  const out = [];
  for (const name of await fs.readdir(path.join(root, 'reviews'))) {
    if (!name.endsWith('.json')) continue;
    try {
      const r = JSON.parse(await fs.readFile(path.join(root, 'reviews', name), 'utf8'));
      const meta = normalizeReviewMeta(r);
      out.push({
        id: meta.id,
        title: r.title,
        source: meta.source,
        sources: meta.sources,
        mode: meta.mode,
        synthesizer: meta.synthesizer,
        createdAt: meta.createdAt,
        range: meta.range,
        partial: meta.partial,
      });
    } catch {}
  }
  return out.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getReview(id, root = DATA) {
  if (!safe(id)) throw new Error('invalid-id');
  const r = JSON.parse(await fs.readFile(path.join(root, 'reviews', id + '.json'), 'utf8'));
  return { ...r, meta: normalizeReviewMeta(r) };
}

export async function deleteReview(id, root = DATA) {
  if (!safe(id)) throw new Error('invalid-id');
  await fs.rm(path.join(root, 'reviews', id + '.json'), { force: true });
}

export async function settings(patch, root = DATA) {
  await initData(root);
  const file = path.join(root, 'settings.json');
  let s = {
    language: 'auto',
    theme: 'auto',
    days: 7,
    agent: 'dsh',
    agents: ['dsh'],
    synthesizer: 'dsh',
    highlightsAndMaxims: true,
    isolateSelfObservation: false,
    reduceMotion: false,
  };
  try {
    const raw = JSON.parse(await fs.readFile(file, 'utf8'));
    s = { ...s, ...raw };
    if (!Array.isArray(raw.agents) && ['dsh', 'codex'].includes(raw.agent)) s.agents = [raw.agent];
  } catch {}
  if (patch) {
    if (['auto', 'zh', 'en'].includes(patch.language)) s.language = patch.language;
    if (['auto', 'light', 'dark'].includes(patch.theme)) s.theme = patch.theme;
    if ([7, 30, 90, 0].includes(patch.days)) s.days = patch.days;
    if (['dsh', 'codex'].includes(patch.agent)) s.agent = patch.agent;
    if (Array.isArray(patch.agents)) {
      const next = [...new Set(patch.agents.filter(a => ['dsh', 'codex'].includes(a)))];
      if (next.length) {
        s.agents = next;
        s.agent = next[0];
        if (!next.includes(s.synthesizer)) s.synthesizer = next[0];
      }
    }
    if (['dsh', 'codex'].includes(patch.synthesizer)) s.synthesizer = patch.synthesizer;
    if (typeof patch.highlightsAndMaxims === 'boolean') s.highlightsAndMaxims = patch.highlightsAndMaxims;
    if (typeof patch.isolateSelfObservation === 'boolean') s.isolateSelfObservation = patch.isolateSelfObservation;
    if (typeof patch.reduceMotion === 'boolean') s.reduceMotion = patch.reduceMotion;
    await atomic(file, s);
  }
  return s;
}

export const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function isPrivateCard(m) {
  const markers = [m?.dimension, m?.domain, m?.title];
  return markers.some(v => typeof v === 'string' && (/^I[1-6](?:\.\d+)?\b/i.test(v.trim()) || /自我观察|写给你自己的信|本心|健康与心理提示/.test(v)));
}

function sanitizeExportText(s, excerpts = new Set()) {
  if (typeof s !== 'string') return '';
  let out = s;
  for (const q of excerpts) if (q && q.length >= 8) out = out.replaceAll(q, '');
  return out
    .replace(/\b(?:Bearer|Basic)\s+[A-Za-z0-9._+/=-]+/gi, '')
    .replace(/\b(?:sk|pk|ghp|gho|xox[abp])[-_][A-Za-z0-9_-]{10,}\b/g, '')
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '')
    .replace(/(?<!\d)(?:\+?86[- ]?)?1[3-9]\d{9}(?!\d)/g, '')
    .replace(/\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/gi, '')
    .replace(/#\d+\b/g, '')
    .replace(/(?:[A-Za-z]:)?[\/\\~](?:[^\s\/\\:*?"<>|\r\n]+[\/\\])+[^\s\/\\:*?"<>|\r\n]*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function exportHtml(r) {
  const meta = normalizeReviewMeta(r);
  const h = escapeHtml;
  const publicCards = [
    ...(r.mirrors || []),
    ...(r.ai_side?.mirrors || []),
    ...(r.society || []),
    ...Object.values(r.tooling || {}).filter(Boolean),
  ].filter(m => m && !isPrivateCard(m));
  const excerpts = new Set([
    ...publicCards,
    ...(r.self || []),
  ].flatMap(m => (m.evidence || []).map(e => e.quote)).filter(q => typeof q === 'string' && q.length >= 8));
  const clean = v => h(sanitizeExportText(v, excerpts));
  const sourceLabel = meta.sources.map(s => s === 'dsh' ? 'DSH' : 'Codex').join(' · ');
  const isEn = meta.language === 'en';
  const adviceCards = ['H', 'A', 'S'].flatMap(d => (r.advice?.[d] || []).map(a =>
    `<article class="card"><div class="kicker">${h(d === 'H' ? (isEn ? 'Ways to improve' : '优化建议') : d === 'A' ? (isEn ? 'Risk prevention' : '风险防范') : (isEn ? 'Working with others' : '外部应对'))}</div>${a.title ? `<h3>${clean(a.title)}</h3>` : ''}<p>${clean(a.body)}</p></article>`)).join('');

  return '<!doctype html><html lang="' + (isEn ? 'en' : 'zh') + '"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><meta name="viewport" content="width=device-width"><title>' + clean(r.title) + '</title><style>body{font:16px/1.8 system-ui,-apple-system,sans-serif;margin:32px auto;padding:0 20px;max-width:680px;background:#f5f4f0;color:#282824}article,.card{background:#fff;padding:24px;border-radius:14px;margin:16px 0}h1{font-size:28px;margin:0 0 12px}h2{font-size:20px;margin:0 0 8px}h3{font-size:17px;margin:0 0 8px}.kicker{font-size:12px;color:#526b62;margin-bottom:6px}footer{font-size:12px;color:#666;margin-top:28px}</style></head><body><h1>' + clean(r.title) + '</h1>' + (r.prelude ? '<p>' + clean(r.prelude) + '</p>' : '') + publicCards.map(m => '<article><div class="kicker">' + clean(m.dimension || '') + (Array.isArray(m.sources) && m.sources.length ? ' · ' + h(m.sources.map(s => s === 'dsh' ? 'DSH' : 'Codex').join(' / ')) : '') + '</div><h2>' + clean(m.title) + '</h2><p>' + clean(m.body) + '</p>' + (m.mechanism ? '<p><b>' + (isEn ? 'Mechanism: ' : '深层机制：') + '</b>' + clean(m.mechanism) + '</p>' : '') + (m.judgment ? '<p><b>' + (isEn ? 'Primary view: ' : '主判断：') + '</b>' + clean(m.judgment) + '</p>' : '') + (m.counterHypothesis ? '<p><b>' + (isEn ? 'Alternative: ' : '反方假设：') + '</b>' + clean(m.counterHypothesis) + '</p>' : '') + (m.readings || []).map(t => '<p>' + clean(t.text) + '</p>').join('') + '</article>').join('') + adviceCards + (r.question ? '<article><div class="kicker">' + (isEn ? 'Open question' : '收束问题') + '</div><p>' + clean(r.question) + '</p></article>' : '') + (r.coda ? '<p>' + clean(r.coda) + '</p>' : '') + '<footer>Melete · ' + h(new Date(meta.createdAt).toLocaleDateString()) + ' · ' + h(sourceLabel) + '</footer></body></html>';
}
