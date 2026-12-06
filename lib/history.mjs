import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { zstdDecompressSync } from 'node:zlib';

export const roots = () => ({
  dsh: path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'sessions'),
  codex: process.env.CODEX_HOME || path.join(os.homedir(), '.codex'),
});

export function redact(s) {
  return String(s || '')
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[邮箱]')
    .replace(/\b(?:sk|pk|ghp|gho|xox[abp])[-_][A-Za-z0-9_-]{10,}/g, '[密钥]')
    .replace(/(?<!\d)(?:\+?86[- ]?)?1[3-9]\d{9}(?!\d)/g, '[电话]')
    .replace(/((?:api[_-]?key|authorization|access[_-]?token|password)["'\s:=]+)[^\s,}\]]{8,}/gi, '$1[密钥]');
}

const textOf = v => typeof v === 'string'
  ? v
  : Array.isArray(v)
    ? v.map(x => x?.text || x?.output || '').join('\n')
    : '';
const stamp = v => typeof v === 'number' ? v : Date.parse(v);

function decode(buf, compressed) {
  if (!compressed) return buf.toString('utf8');
  // DSH writes concatenated zstd frames. Do not silently accept partial frames.
  let pos = 0, total = 0, frames = 0;
  const chunks = [];
  const need = count => { if (count < 0 || pos + count > buf.length) throw new Error('history-unreadable'); };
  while (pos < buf.length) {
    const start = pos;
    need(5);
    if (buf.readUInt32LE(pos) !== 0xfd2fb528) throw new Error('history-unreadable');
    pos += 4;
    const descriptor = buf[pos++];
    if (descriptor & 0x18) throw new Error('history-unreadable');
    const single = !!(descriptor & 0x20), checksum = !!(descriptor & 0x04);
    const dictBytes = [0, 1, 2, 4][descriptor & 3];
    const sizeFlag = descriptor >>> 6;
    const sizeBytes = sizeFlag === 0 ? (single ? 1 : 0) : [0, 2, 4, 8][sizeFlag];
    const headerBytes = (single ? 0 : 1) + dictBytes + sizeBytes;
    need(headerBytes);
    pos += headerBytes;
    let last = false;
    while (!last) {
      need(3);
      const block = buf.readUIntLE(pos, 3);
      pos += 3;
      last = !!(block & 1);
      const kind = (block >>> 1) & 3, size = block >>> 3;
      if (kind === 3 || size > 131072) throw new Error('history-unreadable');
      const bytes = kind === 1 ? 1 : size;
      need(bytes);
      pos += bytes;
    }
    if (checksum) { need(4); pos += 4; }
    const remaining = 128 * 1024 * 1024 - total;
    if (remaining <= 0) throw new Error('history-too-large');
    const decoded = zstdDecompressSync(buf.subarray(start, pos), { maxOutputLength: remaining });
    if (decoded.length > remaining) throw new Error('history-too-large');
    chunks.push(decoded);
    total += decoded.length;
    frames++;
  }
  if (!frames) throw new Error('history-unreadable');
  return Buffer.concat(chunks, total).toString('utf8');
}

function readLines(file, limit = null) {
  const st = fs.lstatSync(file);
  if (!st.isFile() || st.isSymbolicLink() || st.size > 64 * 1024 * 1024) throw new Error('history-too-large');
  const fd = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW);
  try {
    const b = Buffer.alloc(Math.min(st.size, limit ?? st.size));
    fs.readSync(fd, b, 0, b.length, 0);
    return decode(b, file.endsWith('.zstd')).split('\n');
  } finally {
    fs.closeSync(fd);
  }
}

export function parseHistory(file, source, range) {
  const lines = readLines(file);
  const events = [];
  let header = null, partial = false;
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    let o;
    try { o = JSON.parse(lines[i]); } catch { partial = true; continue; }
    if (i === 0) {
      header = source === 'dsh' ? o : o.payload;
      if (source === 'dsh' && (o.type !== 'session' || ![0, 4].includes(o.version))) throw new Error('unsupported-history-version');
      if (source === 'codex' && o.type !== 'session_meta') throw new Error('unsupported-history-version');
    }
    const time = stamp(source === 'dsh' ? o.time : o.timestamp);
    if (!Number.isFinite(time) || time < range.since || time > range.until) continue;
    const d = o.data || o.payload || {};
    let who, text, isFailure = false;
    if (source === 'dsh') {
      if (o.type === 'user/message' && (d.source?.kind === 'user' || (!d.source && d.role === 'user'))) {
        who = 'user';
        text = textOf(d.content);
      } else if (o.type === 'assistant/message') {
        who = 'assistant';
        text = textOf(d.message?.content);
      } else if (o.type === 'tool/call') {
        who = 'tool';
        text = `工具调用：${d.name || '?'} ${typeof d.arguments === 'string' ? d.arguments : JSON.stringify(d.arguments || {})}`;
      } else if (o.type === 'tool/result') {
        who = 'tool';
        if (d.error) {
          isFailure = true;
          text = `工具报错：${typeof d.error === 'string' ? d.error : JSON.stringify(d.error)}`;
        } else {
          text = textOf(d.message?.content) || '';
        }
      } else if (o.type === 'turn/end' && d.reason?.kind === 'aborted') {
        who = 'tool';
        isFailure = true;
        text = '任务中止';
      }
    } else if (o.type === 'response_item') {
      if (d.type === 'message' && ['user', 'assistant'].includes(d.role)) {
        who = d.role;
        text = textOf(d.content);
      } else if (['function_call', 'custom_tool_call'].includes(d.type)) {
        who = 'tool';
        text = `工具调用：${d.name || '?'} ${d.arguments || d.input || ''}`;
      } else if (['function_call_output', 'custom_tool_call_output'].includes(d.type)) {
        who = 'tool';
        text = textOf(d.output);
        if (/(?:error|failed|exit code [1-9]\d*|traceback|exception)/i.test(text)) isFailure = true;
      }
    } else if (source === 'codex' && o.type === 'event_msg' && d.type === 'user_message') {
      who = 'user';
      text = d.message;
    } else if (source === 'codex' && o.type === 'event_msg' && d.type === 'turn_aborted') {
      who = 'tool';
      isFailure = true;
      text = '任务中止';
    }
    if (!text || !who) continue;
    // Runtime instructions and review tasks are not the user's daily collaboration.
    if (who === 'user' && /^(<environment_context>|<user_instructions>|# AGENTS\.md|\[MELETE_REVIEW_TASK\])/.test(text.trim())) continue;
    const clean = redact(text);
    if (!clean.trim()) continue;
    const prev = events.at(-1);
    if (prev?.who === who && prev.text === clean) continue;
    events.push({
      seq: source === 'dsh' ? Number(o.seq) || i : i + 1,
      time,
      who,
      text: clean.slice(0, 6000),
      clipped: clean.length > 6000,
      ...(isFailure ? { isFailure: true } : {}),
    });
  }
  if (!header?.id) throw new Error('missing-session-id');
  if (String(header.cwd || '').includes(`${path.sep}.melete${path.sep}`) || String(header.cwd || '').includes('melete-magpie-private')) return null;
  return { id: String(header.id), project: path.basename(header.cwd || '') || '未命名项目', file, partial, events };
}

function walk(dir, depth, out) {
  if (depth < 0 || !fs.existsSync(dir) || out.length > 6000) return;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.isSymbolicLink()) continue;
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, depth - 1, out);
    else if (f.isFile() && /(?:session(?:\.v\d+)?\.jsonl(?:\.zstd)?|rollout-.*\.jsonl)$/.test(f.name)) out.push(p);
  }
}

const CORRECTION_RE = /(?:先停|停一下|别再|撤回|改回来|我说的是|我没让|不对|弄错|理解错|先别|别动|别改|不用免责|别说教|\b(?:stop|undo|hold on|that's wrong|i said|i meant|don't do|no disclaimer)\b)/i;
const PIVOT_RE = /(?:但(?:是)?|不过|然而|改用|换成|\b(?:however|instead|but|although|rather)\b)/i;
const clipText = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);

export class HistoryScope {
  constructor({ source, root = roots()[source], since = 0, until = Date.now(), maxSessions = 24, onAccess = () => {} }) {
    if (!['dsh', 'codex'].includes(source) || !Number.isFinite(since) || !Number.isFinite(until) || since > until) {
      throw new Error('invalid-history-scope');
    }
    this.source = source;
    this.root = root;
    this.range = { since, until };
    this.maxSessions = maxSessions;
    this.onAccess = onAccess;
    this.sessions = null;
    this.accessed = new Set();
    this.readSeqs = new Map();
    this.skipped = 0;
  }

  *scan() {
    const files = [];
    if (this.source === 'dsh') walk(this.root, 2, files);
    else for (const d of ['sessions', 'archived_sessions']) walk(path.join(this.root, d), 4, files);
    // Retain only the newest 24 sessions, including while scanning a large archive.
    const selected = new Map(), seen = new Map();
    for (const file of files) {
      try {
        if (fs.statSync(file).mtimeMs >= this.range.since) {
          const s = parseHistory(file, this.source, this.range);
          if (s?.events.some(e => e.who === 'user') && (seen.get(s.id) ?? -1) < s.events.length) {
            seen.set(s.id, s.events.length);
            selected.set(s.id, s);
            if (selected.size > this.maxSessions) {
              const oldest = [...selected.values()].sort((a, b) => a.events.at(-1).time - b.events.at(-1).time)[0];
              selected.delete(oldest.id);
            }
          }
        }
      } catch {
        this.skipped++;
      }
      yield;
    }
    this.total = seen.size;
    this.sessions = [...selected.values()].sort((a, b) => b.events.at(-1).time - a.events.at(-1).time);
    this.manifest = this.sessions.map(s => ({
      id: s.id,
      project: s.project,
      first: s.events[0].time,
      last: s.events.at(-1).time,
      messages: s.events.length,
      partial: s.partial,
    }));
  }

  load() { if (!this.sessions) for (const _ of this.scan()) {} }

  async prepare(signal) {
    if (this.sessions) return;
    for (const _ of this.scan()) {
      if (signal?.aborted) throw new Error('cancelled');
      await new Promise(resolve => setImmediate(resolve));
    }
    if (signal?.aborted) throw new Error('cancelled');
  }

  list() {
    this.load();
    this.onAccess({ kind: 'list', total: this.total, selected: this.sessions.length, skipped: this.skipped });
    return {
      source: this.source,
      range: this.range,
      total: this.total,
      included: this.sessions.length,
      capped: this.total > this.sessions.length,
      unreadable: this.skipped,
      messages: this.sessions.reduce((n, s) => n + s.events.length, 0),
      readMessages: [...this.readSeqs.values()].reduce((n, s) => n + s.size, 0),
      clippedMessages: this.sessions.reduce((n, s) => n + s.events.filter(e => e.clipped).length, 0),
      sessions: this.manifest,
    };
  }

  recordRead(sessionId, seqs) {
    this.accessed.add(sessionId);
    if (!this.readSeqs.has(sessionId)) this.readSeqs.set(sessionId, new Set());
    for (const seq of seqs) this.readSeqs.get(sessionId).add(seq);
  }

  read({ sessionId, offset = 0, limit = 24 }) {
    this.load();
    const s = this.sessions.find(x => x.id === sessionId);
    if (!s) throw new Error('session-outside-scope');
    if (!Number.isInteger(offset) || offset < 0 || !Number.isInteger(limit) || limit < 1 || limit > 40) {
      throw new Error('invalid-history-page');
    }
    let size = 0;
    const items = [];
    for (const e of s.events.slice(offset, offset + limit)) {
      if (size + e.text.length > 24000 && items.length) break;
      items.push(e);
      size += e.text.length;
    }
    this.recordRead(s.id, items.map(e => e.seq));
    this.onAccess({ kind: 'read', sessionId: s.id, count: items.length, seqs: items.map(e => e.seq) });
    return {
      sessionId: s.id,
      project: s.project,
      items,
      nextOffset: offset + items.length < s.events.length ? offset + items.length : null,
      total: s.events.length,
      partial: s.partial,
    };
  }

  signals({ maxChars = 7000 } = {}) {
    this.load();
    const cap = Math.max(1000, Math.min(18000, Number(maxChars) || 7000));
    const buckets = [[], [], []];
    for (const s of this.sessions) {
      const chat = s.events.filter(e => e.who === 'user' || e.who === 'assistant');
      const aiOnly = chat.filter(e => e.who === 'assistant');
      const nearby = (event, kind, includeEvent) => {
        let next = 0;
        while (next < aiOnly.length && aiOnly[next].seq <= event.seq) next++;
        const before = aiOnly[next - 1];
        const after = aiOnly[next];
        const turns = [];
        if (before) turns.push({ role: 'ai_before', seq: before.seq, who: 'assistant', time: before.time, quote: clipText(before.text, 140) });
        if (includeEvent) turns.push({ role: kind, seq: event.seq, who: event.who, time: event.time, quote: clipText(event.text, 140) });
        if (after) turns.push({ role: 'ai_after', seq: after.seq, who: 'assistant', time: after.time, quote: clipText(after.text, 160) });
        return { kind, sessionId: s.id, project: s.project, source: this.source, turns };
      };
      for (const e of s.events) {
        if (e.who === 'user' && CORRECTION_RE.test(e.text)) {
          const item = nearby(e, 'correction', true);
          if (item.turns.some(t => t.role === 'ai_before') && item.turns.some(t => t.role === 'ai_after')) buckets[0].push(item);
        }
        if (e.isFailure) {
          const item = nearby(e, 'tool_failure', true);
          if (item.turns.some(t => t.role === 'ai_before' || t.role === 'ai_after')) buckets[1].push(item);
        }
        if (e.who === 'assistant' && e.text.length > 360) {
          const sentences = e.text.match(/[^。！？.!?\n]+[。！？.!?]?/g) || [e.text];
          const pivot = sentences.slice(1).find(line => PIVOT_RE.test(line));
          buckets[2].push({
            kind: 'ai_long_turn',
            sessionId: s.id,
            project: s.project,
            source: this.source,
            turns: [
              { role: 'ai_open', seq: e.seq, who: 'assistant', time: e.time, quote: clipText(sentences[0], 140) },
              ...(pivot ? [{ role: 'ai_pivot', seq: e.seq, who: 'assistant', time: e.time, quote: clipText(pivot, 140) }] : []),
            ],
          });
        }
      }
    }
    for (const bucket of buckets) {
      const reps = [...new Set([0, Math.floor(bucket.length / 2), bucket.length - 1])].filter(i => i >= 0 && i < bucket.length);
      bucket.splice(0, bucket.length, ...reps.map(i => bucket[i]), ...bucket.filter((_, i) => !reps.includes(i)));
    }
    const items = [];
    const readBySession = new Map();
    let used = 2;
    const maxLen = Math.max(...buckets.map(b => b.length), 0);
    for (let i = 0; i < maxLen; i++) {
      for (const bucket of buckets) {
        const entry = bucket[i];
        if (!entry) continue;
        const size = JSON.stringify(entry).length + 2;
        if (used + size > cap) continue;
        items.push(entry);
        used += size;
        if (!readBySession.has(entry.sessionId)) readBySession.set(entry.sessionId, []);
        readBySession.get(entry.sessionId).push(...entry.turns.map(t => t.seq));
      }
    }
    for (const [sessionId, seqs] of readBySession) {
      const uniq = [...new Set(seqs)];
      this.recordRead(sessionId, uniq);
      this.onAccess({ kind: 'read', sessionId, count: uniq.length, seqs: uniq });
    }
    return { source: this.source, count: items.length, budgetChars: cap, items };
  }

  evidence({ sessionId, seq, quote }) {
    this.load();
    const s = this.sessions.find(x => x.id === sessionId);
    const e = s?.events.find(x => x.seq === seq);
    const norm = t => String(t || '').replace(/\s+/g, '').replace(/[“”「」]/g, '');
    const q = redact(quote).slice(0, 1200);
    const verified = !!e && q.length >= 2 && norm(e.text).includes(norm(q));
    return {
      source: this.source,
      sessionId: String(sessionId || ''),
      seq: Number(seq),
      quote: q,
      verified,
      ...(verified ? { who: e.who, time: e.time, project: s.project } : {}),
    };
  }

  context(sessionId, seq) {
    this.load();
    const s = this.sessions.find(x => x.id === sessionId);
    const i = s?.events.findIndex(x => x.seq === seq) ?? -1;
    return i < 0 ? null : s.events.slice(Math.max(0, i - 2), i + 3);
  }
}

export const historyTools = [
  {
    name: 'melete_history_list',
    description: '列出本次复盘允许读取的本 Agent 历史范围。必须先调用，再读取信号切片或按会话分页读取；不要猜测未返回的内容。',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'melete_history_signals',
    description: '提取本 Agent 范围内的 AI 行为高信噪比切片（用户纠偏打断三元组、工具报错/中止前后、AI 长回复转折），保留精确 sessionId 与 seq 坐标。',
    inputSchema: { type: 'object', properties: { maxChars: { type: 'integer' } }, additionalProperties: false },
  },
  {
    name: 'melete_history_read',
    description: '只读一段本次范围内的源历史，保留 sessionId、seq 和时间作为出处。nextOffset 非空表示还有下一页。',
    inputSchema: { type: 'object', properties: { sessionId: { type: 'string' }, offset: { type: 'integer' }, limit: { type: 'integer' } }, required: ['sessionId'], additionalProperties: false },
  },
];

export function callHistory(scope, name, args) {
  if (name === 'melete_history_list') return scope.list();
  if (name === 'melete_history_signals') return scope.signals(args || {});
  if (name === 'melete_history_read') return scope.read(args || {});
  throw new Error('tool-not-allowed');
}
