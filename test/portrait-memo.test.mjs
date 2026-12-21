import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildPolishPrompt, applyPolish } from '../lib/review.mjs';
import { settings, exportHtml } from '../lib/store.mjs';

test('Magpie polish prompt and applyPolish handle selfPortrait, memo, verified modelIdentity, participants, and onFreeForms', () => {
  const review = {
    meta: { language: 'zh', range: '2026-12-01 ~ 2026-12-21', sources: ['dsh', 'codex'], synthesizer: 'dsh' },
    title: '原题',
    mirrors: [{
      dimension: 'H1.1',
      eventTitle: '先收窄范围',
      title: '边界清楚',
      body: '先收窄范围\n\n让 AI 少走弯路。',
      evidence: [{ quote: '先给我看草图', identity: { host: 'Codex', agent: 'Codex', model: 'gpt-5.2-codex', basis: 'event' } }],
    }],
    ai_side: { mirrors: [] },
    society: [],
  };
  const { prompt, quotes, inputCards, seed, drawnLabels, participants } = buildPolishPrompt({
    review,
    language: 'zh',
    freeReview: true,
    freeReviewMode: 'balanced',
    menuSeed: 'magpie-seed-1',
    recentForms: ['bio'],
  });
  assert.match(prompt, /selfPortrait/);
  assert.match(prompt, /memo/);
  assert.equal(drawnLabels.length, 2);
  assert.equal(participants.length, 1);

  let recordedForms = null;
  const out = applyPolish(review, JSON.stringify({
    title: '草图先定',
    summary: '简洁总评。',
    shareCoverNote: '封面序言。',
    question: '下一步试什么？',
    freeReview: {
      title: '万花筒',
      selfPortrait: {
        form: 'qa',
        body: '我是本期做汇总的执笔读者，翻完这几段觉得你最看重先定草图。',
        modelIdentity: { displayName: 'FAKE MODEL', modelId: 'spoof-1', basis: 'response' },
        messageForNext: { audience: 'user', text: '继续留白。' },
      },
      cards: [{ type: 'note', title: '先定草图', text: '草图比长篇说明更管用。', priority: 1 }],
      memo: { title: '顺手记一句', body: '那句先给我看草图很干脆。', sign: '汇总执笔' },
    },
  }), {
    enabled: false,
    freeReview: true,
    language: 'zh',
    quotes,
    inputCards,
    seed,
    drawnLabels,
    participants,
    writerIdentity: { displayName: 'DeepSeek V3', modelId: 'deepseek-chat', provider: 'deepseek', host: 'Magpie Gateway', basis: 'response' },
    recentForms: ['bio'],
    onFreeForms: f => { recordedForms = f; },
  });

  assert.equal(out.freeReview.seed, 'magpie-seed-1');
  assert.equal(out.freeReview.selfPortrait.modelIdentity.displayName, 'DeepSeek V3');
  assert.equal(out.freeReview.selfPortrait.modelIdentity.modelId, 'deepseek-chat');
  assert.equal(out.freeReview.selfPortrait.modelIdentity.writerRole, 'reviewer-only');
  assert.ok(!JSON.stringify(out.freeReview).includes('FAKE MODEL'));
  assert.deepEqual(recordedForms, ['qa', 'bio']);
});

test('Magpie settings allowlists lastFreeForms and exportHtml respects showVerifiedSources', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'melete-magpie-pm-'));
  try {
    const s = await settings({ lastFreeForms: ['diary', '../evil', 'bio', 'resume', 'qa', 'colophon'] }, dir);
    assert.deepEqual(s.lastFreeForms, ['diary', 'bio', 'resume', 'qa']);
    const r = {
      meta: { language: 'zh', range: '2026-12-01 ~ 2026-12-21', sources: ['dsh'], createdAt: Date.now(), generation: { stages: 2, freeReview: true, freeReviewSource: 'public-quotes' } },
      title: '测试',
      mirrors: [],
      freeReview: {
        title: '自画像与便笺',
        selfPortrait: {
          form: 'bio',
          body: '这段自画像用来检查导出开关是否生效。',
          modelIdentity: { displayName: 'Magpie Model', modelId: 'mag-v1', provider: 'TestLab', host: 'Magpie Gateway', generatedAt: '2026-12-21', basis: 'response', writerRole: 'collaborator' },
        },
        cards: [{ type: 'note', title: '观察', text: '普通卡片独立渲染。', priority: 1 }],
        memo: { title: '结尾便笺', body: '这一句放在最后。', sign: '搭档' },
      },
    };
    const named = exportHtml(r, { showVerifiedSources: true, includeSelf: false });
    assert.ok(named.includes('Magpie Model'));
    assert.ok(named.includes('结尾便笺'));
    const hidden = exportHtml(r, { showVerifiedSources: false, includeSelf: false });
    assert.ok(!hidden.includes('Magpie Model'));
    assert.ok(!hidden.includes('TestLab'));
    assert.ok(hidden.includes('已按当前分享设置隐藏模型身份'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
