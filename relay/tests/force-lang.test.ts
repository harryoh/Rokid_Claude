import { describe, it, expect } from 'vitest';
import { WebSocket } from 'ws';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRelayServer } from '../src/server';

async function setup(forceLang?: 'ko' | 'en' | 'zh') {
  const langSeen: string[] = [];
  const dir = mkdtempSync(join(tmpdir(), 'rokid-force-'));
  const srv = createRelayServer({
    sandboxDir: dir, webDir: dir, stateDir: dir, modelPath: 'unused', forceLang,
    transcriber: async (_w: string, _m: string, lang: string) => { langSeen.push(lang); return ''; },
    runner: () => ({ events: (async function* () {})(), stop() {} }),
  });
  await new Promise<void>((r) => srv.http.listen(0, r));
  const ws = await new Promise<WebSocket>((resolve) => {
    const w = new WebSocket(`ws://localhost:${(srv.http.address() as any).port}`);
    w.on('open', () => resolve(w));
  });
  const transcript = () => new Promise<void>((resolve) => {
    const h = (raw: Buffer) => { if (JSON.parse(raw.toString()).type === 'transcript') { ws.off('message', h); resolve(); } };
    ws.on('message', h);
  });
  const audio = async () => { const t = transcript(); ws.send(JSON.stringify({ type: 'audio', wav: Buffer.from('x').toString('base64') })); await t; };
  return { srv, ws, langSeen, audio };
}

describe('relay language', () => {
  it('defaults to Korean before or without a hello language', async () => {
    const { srv, ws, langSeen, audio } = await setup();
    await audio();
    expect(langSeen).toEqual(['ko']);
    ws.close(); srv.http.close();
  });
  it('forceLang overrides the client hello and setLang', async () => {
    const { srv, ws, langSeen, audio } = await setup('ko');
    ws.send(JSON.stringify({ type: 'hello', lang: 'en' }));
    await audio();
    ws.send(JSON.stringify({ type: 'setLang', lang: 'en' }));
    await audio();
    expect(langSeen).toEqual(['ko', 'ko']);
    ws.close(); srv.http.close();
  });
});
