import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { normalizeLang, tr } from '../src/i18n';
import { parseModelCommand } from '../src/model';
import { buildArgs } from '../src/claude-runner';

describe('Korean', () => {
  it('normalizeLang keeps ko', () => {
    expect(normalizeLang('ko')).toBe('ko');
  });
  it('tr(ko) transcribes Korean, has three distinct permission options and a reply hint', () => {
    const t = tr('ko');
    expect(t.whisperLang).toBe('ko');
    const opts = [t.permOnce, t.permKind, t.permDeny];
    expect(new Set(opts).size).toBe(3);
    opts.forEach((o) => expect(o.length).toBeGreaterThan(0));
    expect(t.modelCancel.length).toBeGreaterThan(0);
    expect(t.replyHint).toBeTruthy();
  });
  it('zh and en add no reply hint', () => {
    expect(tr('en').replyHint).toBeNull();
    expect(tr('zh').replyHint).toBeNull();
  });
  it('model switch intent in Korean', () => {
    expect(parseModelCommand('모델 바꿔줘', 'ko')).toEqual({ kind: 'pick' });
    expect(parseModelCommand('모델 변경', 'ko')).toEqual({ kind: 'pick' });
    expect(parseModelCommand('지금 무슨 모델이야?', 'ko')).toBeNull();
  });
  it('buildArgs passes an appended system prompt only when given', () => {
    const a = buildArgs({ prompt: 'p', cwd: '/', appendSystemPrompt: 'Reply in Korean.' });
    const i = a.indexOf('--append-system-prompt');
    expect(i).toBeGreaterThan(-1);
    expect(a[i + 1]).toBe('Reply in Korean.');
    expect(buildArgs({ prompt: 'p', cwd: '/' })).not.toContain('--append-system-prompt');
  });
  it('Korean dictionary parses with non-empty entries', () => {
    const d = JSON.parse(readFileSync(new URL('../dictionary.ko.json', import.meta.url), 'utf8'));
    expect(Object.keys(d).length).toBeGreaterThan(0);
    Object.values(d).forEach((v) => expect(String(v).length).toBeGreaterThan(0));
  });
});
