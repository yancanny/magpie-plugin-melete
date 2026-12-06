import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { zstdCompressSync } from 'node:zlib';
import { HistoryScope, parseHistory, redact } from '../lib/history.mjs';
import { parseSourceReview, finalizeSingleReview, parseJointReview, applyPolish } from '../lib/review.mjs';
import { exportHtml, normalizeReviewMeta } from '../lib/store.mjs';
import { fixtures, rawResult } from './fixtures.mjs';

const temp = () => fs.mkdtemp(path.join(os.tmpdir(), 'melete-unit-'));

test('range, source scope, paging, and exact evidence', async () => {
  const root = await temp();
  try {
    const range = await fixtures(root);
    const s = new HistoryScope({ source: 'dsh', root, ...range });
    assert.equal(s.list().total, 2);
    assert.throws(() => s.read({ sessionId: '../other' }), /scope/);
    assert.throws(() => s.read({ sessionId: 'dsh-fixture-1', offset: -1 }), /page/);
    const page = s.read({ sessionId: 'dsh-fixture-1', limit: 1 });
    assert.equal(page.nextOffset, 1);
    assert.equal(s.list().readMessages, 1);
    assert.equal(s.evidence({ sessionId: 'dsh-fixture-1', seq: 1, quote: page.items[0].text }).verified, true);
    assert.equal(s.evidence({ sessionId: 'dsh-fixture-2', seq: 1, quote: page.items[0].text }).verified, false);
    assert.equal(new HistoryScope({ source: 'dsh', root, since: range.until + 1, until: range.until + 1000 }).list().total, 0);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test('concatenated DSH zstd frames preserve events and reject truncated frames', async () => {
  const root = await temp();
  try {
    const range = await fixtures(root);
    const p = path.join(root, 'project/session-1/session.v4.jsonl');
    const lines = (await fs.readFile(p, 'utf8')).trim().split('\n');
    const compressed = Buffer.concat(lines.map(l => zstdCompressSync(Buffer.from(l + '\n'))));
    await fs.writeFile(p + '.zstd', compressed);
    const s = parseHistory(p + '.zstd', 'dsh', range);
    assert.equal(s.events.length, 2);

    const original = await fs.readFile(p);
    const cut = original.indexOf(Buffer.from('请')) + 1;
    const first = zstdCompressSync(original.subarray(0, cut));
    const second = zstdCompressSync(original.subarray(cut));
    await fs.writeFile(p + '.zstd', Buffer.concat([first, second]));
    assert.equal(parseHistory(p + '.zstd', 'dsh', range).events.length, 2);
    for (let end = 1; end < first.length; end++) {
      await fs.writeFile(p + '.zstd', first.subarray(0, end));
      assert.throws(() => parseHistory(p + '.zstd', 'dsh', range));
    }
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test('Codex response item history remains in its own source and symlink is ignored', async () => {
  const root = await temp(), other = await temp();
  try {
    const range = await fixtures(root, 'codex');
    const s = new HistoryScope({ source: 'codex', root, ...range });
    assert.equal(s.list().total, 2);
    assert.equal(s.read({ sessionId: 'codex-fixture-2' }).items[0].seq, 2);
    assert.equal(new HistoryScope({ source: 'dsh', root, ...range }).list().total, 0);

    await fixtures(other, 'dsh');
    await fs.symlink(path.join(other, 'project'), path.join(root, 'linked'));
    assert.equal(new HistoryScope({ source: 'dsh', root, ...range }).list().total, 0);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
    await fs.rm(other, { recursive: true, force: true });
  }
});

test('HistoryScope.signals extracts correction triplets, tool errors, and marks turns as read', async () => {
  const root = await temp();
  try {
    const now = Date.now();
    const dir = path.join(root, 'project/session-sig');
    await fs.mkdir(dir, { recursive: true });
    const rows = [
      { type: 'session', version: 4, id: 'sig-1', createdAt: now - 60000, cwd: '/tmp/sig-proj', delegationDepth: 0 },
      { type: 'assistant/message', seq: 1, time: now - 50000, data: { message: { content: [{ type: 'text', text: '我顺手把另外三个无关模块也改了。' }] } } },
      { type: 'user/message', seq: 2, time: now - 40000, data: { source: { kind: 'user' }, content: [{ type: 'text', text: '停一下，我没让你改别的模块，先撤回。' }] } },
      { type: 'assistant/message', seq: 3, time: now - 30000, data: { message: { content: [{ type: 'text', text: '好的，我先停下来核对。不过这里有依赖冲突。' + '补充说明。'.repeat(60) }] } } },
      { type: 'tool/result', seq: 4, time: now - 25000, data: { error: 'ENOENT missing file' } },
      { type: 'assistant/message', seq: 5, time: now - 20000, data: { message: { content: [{ type: 'text', text: '报错了，我换个思路重查。' }] } } },
    ];
    await fs.writeFile(path.join(dir, 'session.v4.jsonl'), rows.map(r => JSON.stringify(r)).join('\n') + '\n');
    const scope = new HistoryScope({ source: 'dsh', root, since: now - 120000, until: now });
    const sig = scope.signals({ maxChars: 6000 });
    assert.ok(sig.count >= 2);
    assert.ok(sig.items.some(i => i.kind === 'correction'));
    assert.ok(sig.items.some(i => i.kind === 'tool_failure'));
    assert.ok(scope.readSeqs.get('sig-1')?.has(2));
    assert.equal(scope.evidence({ sessionId: 'sig-1', seq: 2, quote: '停一下，我没让你改别的模块' }).verified, true);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test('verification enforces read evidence, user-only self domain, no intention = no experiments, and excludes self from exportHtml', async () => {
  const root = await temp();
  try {
    const range = await fixtures(root);
    const s = new HistoryScope({ source: 'dsh', root, ...range });
    const raw = rawResult(s);
    // Inject an AI reply into self domain: must be stripped by cleanCard(domain='I')
    raw.self.push({
      dimension: 'I1.1',
      title: '误用AI回复测试',
      body: '这条引用了AI回复，必须被拦截。',
      evidence: [{ sessionId: 'dsh-fixture-2', seq: 2, quote: '我会先核对 DSH_MARKER_2 的出处' }],
    });
    const stage1 = parseSourceReview(JSON.stringify(raw), s, { intention: '', language: 'zh' });
    assert.equal(stage1.self.length, 1); // only user-authored one survived
    const r = finalizeSingleReview(stage1, { id: 'example', createdAt: Date.now(), range, intention: '', language: 'zh' });
    assert.equal(r.mirrors.length, 1);
    assert.deepEqual(r.experiments, []);
    assert.equal(r.meta.schema, 'melete.magpie.review@2');
    assert.equal(r.meta.lens, 'melete-official@0.5.0');

    const html = exportHtml(r);
    assert(!html.includes('dsh-fixture-1'));
    assert(!html.includes('/tmp/fictitious'));
    assert(!html.includes('你在意信息是否站得住')); // Domain I excluded from export
    assert(!html.includes('AI 判断并不准确'));

    raw.mirrors[0].evidence[0].quote = '根本没有出现的句子';
    raw.ai_side.mirrors = [];
    raw.self = [];
    assert.throws(() => parseSourceReview(JSON.stringify(raw), s, { intention: '', language: 'zh' }), /no-verified-evidence/);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test('joint verification recomputes deterministic source badges, rejects cross-source forgery, and applies polish safely', async () => {
  const rootD = await temp(), rootC = await temp();
  try {
    const rD = await fixtures(rootD, 'dsh');
    const rC = await fixtures(rootC, 'codex');
    const sD = new HistoryScope({ source: 'dsh', root: rootD, ...rD });
    const sC = new HistoryScope({ source: 'codex', root: rootC, ...rC });
    const st1D = parseSourceReview(JSON.stringify(rawResult(sD)), sD, { intention: '', language: 'zh' });
    const st1C = parseSourceReview(JSON.stringify(rawResult(sC)), sC, { intention: '', language: 'zh' });
    const stage1BySource = { dsh: st1D, codex: st1C };

    // Deliberately claim wrong source on evidence and add a fabricated quote
    const synthPayload = {
      title: '双源联合复盘',
      prelude: '跨越两个工具的真实协作轨迹。',
      mirrors: [{
        dimension: 'H2.2',
        title: '在两个工具里都先要求核对',
        body: '不论用哪家工具，你都会先把核对标准立在前面，这是稳定习惯。',
        mechanism: '跨工具一致的前置校验。',
        glossary: [],
        judgment: '核对习惯稳定存在。',
        counterHypothesis: '可能样本均属同类型工程问题。',
        sources: ['codex'], // intentionally wrong; should be recomputed to ['dsh', 'codex']
        evidence: [
          { source: 'dsh', sessionId: st1D.mirrors[0].evidence[0].sessionId, seq: st1D.mirrors[0].evidence[0].seq, quote: st1D.mirrors[0].evidence[0].quote },
          { source: 'codex', sessionId: st1C.mirrors[0].evidence[0].sessionId, seq: st1C.mirrors[0].evidence[0].seq, quote: st1C.mirrors[0].evidence[0].quote },
          { source: 'dsh', sessionId: st1C.mirrors[0].evidence[0].sessionId, seq: 1, quote: '跨源造假引文' },
        ],
      }],
      ai_side: { mirrors: [st1D.ai_side.mirrors[0], st1C.ai_side.mirrors[0]], notesBySource: { dsh: 'DSH先查后答', codex: 'Codex先跑后报' } },
      society: [],
      self: [],
      advice: { H: [{ title: '保持', body: '继续保持。' }], A: [], S: [], I: [] },
      question: '下一步看什么？',
    };

    const joint = parseJointReview(JSON.stringify(synthPayload), stage1BySource, {
      id: 'joint-1', createdAt: Date.now(), range: rD, intention: '', language: 'zh', synthesizer: 'dsh', isolateSelfObservation: true,
    });
    assert.deepEqual(joint.mirrors[0].sources, ['dsh', 'codex']);
    assert.equal(joint.mirrors[0].evidence.length, 2);
    // Isolate self observation (Option A): self kept per source locally
    assert.equal(joint.self.length, 2);
    assert.deepEqual(joint.self[0].sources, ['dsh']);
    assert.deepEqual(joint.self[1].sources, ['codex']);

    const polished = applyPolish(joint, JSON.stringify({
      title: '精炼总标题',
      summary: '精炼总评',
      question: '收束之问？',
      annotations: [{ id: 'H1', highlight: '先把核对标准立在前面', maximId: 'm1' }],
    }), { enabled: true, language: 'zh', quotes: [], inputCards: [{ id: 'H1', body: joint.mirrors[0].body }] });
    assert.equal(polished.mirrors[0].highlight, '先把核对标准立在前面');
    assert.equal(polished.mirrors[0].maxim.from, '《论语·为政》 / Analects');
  } finally {
    await fs.rm(rootD, { recursive: true, force: true });
    await fs.rm(rootC, { recursive: true, force: true });
  }
});

test('secrets, markup safety, and legacy @1 review compatibility', () => {
  assert(!redact('sk-abcdefghijklmnopqrstuvwxyz123456').includes('abcdefghijklmnopqrstuvwxyz'));
  assert(!redact('a@b.com 13800138000').includes('a@b.com'));
  const legacy = {
    title: '<script>alert(1)</script>',
    meta: { id: 'old-1', language: 'zh', createdAt: Date.now(), source: 'dsh' },
    mirrors: [], society: [], question: '<img src=x>', ai_side: { mirrors: [] },
  };
  const normMeta = normalizeReviewMeta(legacy);
  assert.deepEqual(normMeta.sources, ['dsh']);
  assert.equal(normMeta.mode, 'single');
  const html = exportHtml(legacy);
  assert(!html.includes('<script>'));
  assert(html.includes('&lt;script&gt;'));
});
