import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import {
  aiAttributionText,
  buildCoverMeta,
  normalizeFreeReview,
  paginateFreeReview,
  promoFooterHtml,
  promoFooterText,
} from '../lib/free-review.mjs';
import { exportHtml, settings } from '../lib/store.mjs';
import { isStaticHtml } from '../lib/static-html.mjs';
import { applyPolish, buildPolishPrompt, toMarkdown } from '../lib/review.mjs';

const clientSource = readFileSync(new URL('../dist/client.js', import.meta.url), 'utf8');

function loadClientExports() {
  let mod;
  const React = {
    Component: class {},
    createElement: (type, props, ...children) => ({ type, props, children }),
    useEffect() {},
    useRef: value => ({ current: value }),
    useState: value => [typeof value === 'function' ? value() : value, () => {}],
  };
  const window = { __ModuleLoader__: { load: def => { mod = def; } } };
  const marker = '    // ---------- 主面板 ----------';
  runInNewContext(
    clientSource.replace(
      marker,
      '    return { ReviewCards, buildShareData, normalizeFreeReviewClient, paginateFreeReviewClient, buildCoverMetaClient, promoFooterTextClient };\n' + marker,
    ),
    { window, navigator: { language: 'zh-CN' } },
  );
  return mod.factory(() => React);
}

function flatten(node) {
  if (!node || typeof node !== 'object') return [];
  if (Array.isArray(node)) return node.flatMap(flatten);
  return [node, ...(node.children || []).flatMap(flatten)];
}

function textOf(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (typeof node === 'object') return (node.children || []).map(textOf).join('');
  return '';
}

test('Magpie settings enable free review by default and persist toggles', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'melete-magpie-fr-'));
  try {
    const initial = await settings(null, dir);
    assert.equal(initial.enableFreeReview, true);
    const updated = await settings({ enableFreeReview: false }, dir);
    assert.equal(updated.enableFreeReview, false);
    const reloaded = await settings(null, dir);
    assert.equal(reloaded.enableFreeReview, false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('Magpie cover meta, timezone/cross-year stability, 4-page cap, and card-only rejection', () => {
  const crossYear = buildCoverMeta({ meta: { rangeKind: 'days', days: 30, createdAt: '2026-01-01T02:00:00Z', timezone: 'America/Los_Angeles' } }, 'zh');
  assert.equal(crossYear.title, '我和 AI 的这 30 天');
  assert.equal(crossYear.subtitleDate, '2025.12.31');
  assert.equal(crossYear.footerYear, 2025);

  const oldReexport = buildCoverMeta({
    meta: { rangeKind: 'year', year: 2025, coverDate: '2025.12.28', createdYearLocal: 2025, createdAt: '2025-12-28T10:00:00Z' },
  }, 'zh');
  assert.equal(oldReexport.title, '我和 AI 的 2025');
  assert.equal(oldReexport.subtitleDate, '2025.12.28');
  assert.equal(oldReexport.footerYear, 2025);

  assert.equal(normalizeFreeReview({ profileCard: { items: [{ label: '品味', text: '仅做卡片不算交付' }] } }), null);

  const longBlocks = Array.from({ length: 16 }, (_, i) => ({
    type: i === 2 ? 'unrecognized-block' : 'prose',
    text: `第 ${i + 1} 段关于多端协作节奏与复盘收束的自由正文，确保分页在四页上限内清晰可读。`.repeat(3),
  }));
  const normalized = normalizeFreeReview({
    title: '多端协作的纹理',
    blocks: longBlocks,
    profileCard: { title: '顺手记下', items: [{ label: '习惯', text: '不同工具之间保持同一套验证底线。' }] },
  });
  assert.ok(normalized);
  assert.equal(normalized.blocks[2].type, 'prose');
  const pages = paginateFreeReview(normalized, { maxPages: 4 });
  assert.ok(pages.length >= 1 && pages.length <= 4);
});

test('Magpie HTML export and Markdown include Free Review, 9-lang promo footer link, and respect privacy boundary', () => {
  for (const lang of ['zh', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'ru', 'pt']) {
    const plain = promoFooterText(lang, 2026);
    const html = promoFooterHtml(lang, 2026);
    assert.ok(plain.includes('melete-skill') && plain.includes('2026'));
    assert.ok(html.includes('https://github.com/yancanny/melete-skill'));
    assert.ok(aiAttributionText(lang).length > 4);
  }

  const review = {
    meta: { id: 'magpie-2026', createdAt: '2026-12-20T08:00:00Z', rangeKind: 'year', year: 2026, lang: 'zh', timezone: 'Asia/Shanghai', sources: ['dsh', 'claude'], generation: { stages: 2, freeReview: true, freeReviewSource: 'public-isolated' } },
    title: '多端年度协作',
    mirrors: [{ dimension: 'H1.1', title: '跨端保持同一底线', body: '公开观察正文。', evidence: [] }],
    self: [{ dimension: 'I1.1', title: '私密自我观察', body: '私密观察正文。' }],
    self_letter: '私密信件不应进入公开导出。',
    freeReview: {
      title: '自由一页',
      blocks: [{ type: 'prose', text: '这一年在多个工具间切换时，你依然先定边界再推进。' }],
      profileCard: { title: '顺手记下', items: [{ label: '偏好', text: '先跑小样例。' }] },
    },
  };
  const html = exportHtml(review, { includeSelf: false });
  assert.equal(isStaticHtml(html), true);
  assert.match(html, /id="domain-F"/);
  assert.match(html, /自由一页/);
  assert.match(html, /由你选用的 AI 生成/);
  assert.doesNotMatch(html, /私密信件不应进入公开导出/);
  assert.equal((html.match(/https:\/\/github\.com\/yancanny\/melete-skill/g) || []).length, 1);
  assert.match(toMarkdown(review), /自由复盘/);
});

test('Magpie client UI places Free Review tab F after I, hides when absent/card-only, and sets share metadata', () => {
  const { ReviewCards, buildShareData, promoFooterTextClient } = loadClientExports();
  const reviewWithFree = {
    meta: { id: 'm-ui-1', generation: { stages: 2 }, createdAt: '2026-12-20T08:00:00Z', rangeKind: 'month', month: 7, timezone: 'Asia/Shanghai' },
    title: '七月复盘',
    mirrors: [{ dimension: 'H1.1', title: '公开镜子', body: '正文。', evidence: [] }],
    self: [{ dimension: 'I1.1', title: '给自己的信' }],
    freeReview: {
      title: '七月的自由正文',
      blocks: [{ type: 'prose', text: '独立成立的自由复盘正文，去掉卡片依然完整。' }],
    },
  };
  const tree = flatten(ReviewCards({ review: reviewWithFree, t: k => k, style: 'greek', lang: 'zh' }));
  const tabs = tree.filter(n => n.props?.role === 'tab').map(n => textOf(n));
  assert.match(tabs[tabs.length - 1], /自由复盘/);
  assert.match(tabs[tabs.length - 2], /自画像|自我观察|domI|给自己的信/);

  const treeNoFree = flatten(ReviewCards({
    review: { ...reviewWithFree, freeReview: null },
    t: k => k, style: 'greek', lang: 'zh',
  }));
  const tabsNoFree = treeNoFree.filter(n => n.props?.role === 'tab').map(n => textOf(n));
  assert.equal(tabsNoFree.length, 5);
  assert.match(tabsNoFree[tabsNoFree.length - 1], /自由复盘/);

  const share = buildShareData(reviewWithFree, 'zh', {}, { includeSelf: true });
  assert.equal(share.headline, '我和 AI 的 7 月');
  assert.equal(share.freePages.length, 1);
  assert.equal(share.footerYear, 2026);
  assert.match(promoFooterTextClient('zh', share.footerYear), /melete-skill/);
});

test('regression: polish isolates self_letter/I domain, marks freeReviewSource=public-isolated, HTML filters sentinels/legacy and keeps methodIdeas.url static', () => {
  const review = {
    meta: {
      id: 'mag-pub-1', createdAt: Date.parse('2026-12-20T08:00:00Z'), rangeKind: 'year', year: 2026, language: 'zh', timezone: 'UTC',
      project: 'SECRET_PROJ_MAGPIE',
      generation: { stages: 2 },
    },
    title: 'Magpie 合成复盘',
    mirrors: [{ dimension: 'H1.1', title: '公开镜子', body: '在 SECRET_PROJ_MAGPIE 里先拆解问题。', evidence: [{ quote: 'PRIVATE_QUOTE_MAGPIE', where: '会话1' }] }],
    self: [{ dimension: 'I1.1', title: '私密卡', body: 'PRIVATE_I_MAGPIE' }],
    self_letter: 'SELF_LETTER_MAGPIE_SENTINEL',
    methodIdeas: [{ name: '方法建议', why: '保留原文且不变外链', try: '先试一次', url: 'https://example.com/magpie-method' }],
  };
  const built = buildPolishPrompt({ review, language: 'zh', enabled: false, freeReview: true });
  assert.match(built.prompt, /最多 15 张/);
  assert.match(built.prompt, /extraStats/);
  const flagship = buildPolishPrompt({ review, enabled: false, freeReviewMode: 'flagship' });
  assert.match(flagship.prompt, /最多 15 张/);
  for (const [result, expected] of [[built, 12], [flagship, 16]]) {
    const menu = result.prompt.match(/优先从 (stamp.+?customDiagram) 中挑/)[1].split('/');
    assert.equal(new Set(menu).size, expected);
  }
  assert.ok(!built.prompt.includes('PRIVATE_I_MAGPIE'), 'polish prompt must isolate self cards');
  assert.ok(!built.prompt.includes('SELF_LETTER_MAGPIE_SENTINEL'), 'polish prompt must isolate self_letter');
  const polished = applyPolish(review, JSON.stringify({
    title: '润色标题',
    summary: '润色总览。',
    question: '',
    methodIdeas: [{ name: '方法建议', why: '保留原文且不变外链', try: '先试一次', url: 'https://example.com/magpie-method' }],
    freeReview: {
      title: '公开自由复盘',
      blocks: [
        { type: 'prose', text: 'MAGPIE_PUBLIC_FREE_BODY 来自公开协作材料。' },
        { type: 'quote', text: '普通公开引句。', cite: 'SELF_LETTER_MAGPIE_SENTINEL' },
      ],
    },
  }), { enabled: false, freeReview: true, language: 'zh', quotes: built.quotes, inputCards: built.inputCards });
  assert.equal(polished.meta?.generation?.freeReviewSource, 'public-quotes');

  const publicHtml = exportHtml(polished, { includeSelf: false, hideProjects: true });
  assert.equal(isStaticHtml(publicHtml), true);
  assert.ok(publicHtml.includes('MAGPIE_PUBLIC_FREE_BODY'));
  assert.ok(!publicHtml.includes('SELF_LETTER_MAGPIE_SENTINEL'));
  assert.ok(!publicHtml.includes('SECRET_PROJ_MAGPIE'));
  assert.ok(publicHtml.includes('https://example.com/magpie-method'));
  assert.deepEqual(publicHtml.match(/<a\s+[^>]*href="https?:\/\/[^"]+"/g) || [], ['<a href="https://github.com/yancanny/melete-skill"']);

  const privateHtml = exportHtml(polished, { includeSelf: true, hideProjects: false });
  assert.ok(privateHtml.includes('SELF_LETTER_MAGPIE_SENTINEL'));
  assert.ok(privateHtml.includes('SECRET_PROJ_MAGPIE'));

  const legacy = {
    ...review,
    freeReview: { title: '旧自由复盘', blocks: [{ type: 'prose', text: 'LEGACY_MAGPIE_PRIVATE_PARAPHRASE' }] },
  };
  const legacyPub = exportHtml(legacy, { includeSelf: false });
  assert.ok(!legacyPub.includes('LEGACY_MAGPIE_PRIVATE_PARAPHRASE'));
  assert.ok(!legacyPub.includes('id="domain-F"'));
  const legacyFull = exportHtml(legacy, { includeSelf: true });
  assert.ok(legacyFull.includes('LEGACY_MAGPIE_PRIVATE_PARAPHRASE'));
});

test('audit regression: Magpie real dist/client.js respects includeSelf, shareBlocks, priority tail, and UTC/CJK cover', () => {
  const { buildShareData, normalizeFreeReviewClient, paginateFreeReviewClient, buildCoverMetaClient } = loadClientExports();
  const legacyClientReview = {
    meta: { id: 'mlc-1', createdAt: '2026-01-01T00:30:00Z', range: '最近 30 天', generation: { stages: 2, freeReview: true } },
    title: '旧复盘',
    mirrors: [{ dimension: 'H1.1', title: '公开镜子', body: '公开分析正文。', evidence: [] }],
    freeReview: { title: '未隔离自由页', blocks: [{ type: 'prose', text: 'MAGPIE_LEGACY_CLIENT_PRIVATE_SENTINEL 绝不能进入公开分享数据。' }] },
  };
  assert.equal(buildShareData(legacyClientReview, 'zh', {}, { includeSelf: false }).freePages.length, 0);
  assert.equal(buildShareData(legacyClientReview, 'zh', {}, { includeSelf: true }).freePages.length, 1);
  const cov = buildCoverMetaClient(legacyClientReview, 'zh');
  assert.equal(cov.kind, 'days');
  assert.equal(cov.days, 30);
  assert.equal(cov.subtitleDate, '2026.01.01');
  assert.equal(cov.footerYear, 2026);

  const shareFr = normalizeFreeReviewClient({
    title: '分享版优先测试',
    blocks: Array.from({ length: 12 }, (_, i) => ({ type: 'prose', text: `MAGPIE_FULL_${i + 1} ` + '长文段落内容用于触发超过四页上限。'.repeat(16) })),
    shareBlocks: [{ type: 'prose', text: 'MAGPIE_AI_SHARE_READY 模型准备的精简分享版正文。' }],
  });
  const sharePages = paginateFreeReviewClient(shareFr, { maxPages: 4, pageBudget: 420 });
  assert.equal(sharePages.length, 1);
  assert.ok(sharePages[0].blocks[0].text.includes('MAGPIE_AI_SHARE_READY'));

  const prioFr = normalizeFreeReviewClient({
    title: '优先级测试',
    blocks: [
      { type: 'prose', priority: 3, text: 'LOW_DROP_1 ' + '次要背景说明。'.repeat(28) },
      { type: 'prose', priority: 1, text: 'HIGH_HEAD_KEEP 这是开头的核心观察结论。'.repeat(4) },
      { type: 'prose', priority: 1, text: 'HIGH_TAIL_KEEP 这是结尾的高优先级收束段落。'.repeat(5) },
    ],
  });
  const prioText = paginateFreeReviewClient(prioFr, { maxPages: 4, pageBudget: 420 }).flatMap(p => p.blocks).map(b => b.text || '').join('\n');
  assert.ok(prioText.includes('HIGH_HEAD_KEEP') && prioText.includes('HIGH_TAIL_KEEP'));
  assert.ok(!prioText.includes('…'));
});
