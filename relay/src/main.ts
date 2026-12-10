import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { randomBytes } from 'node:crypto';
import { createRelayServer } from './server';
import { runClaude, runnerOptions } from './claude-runner';
import { normalizeLang } from './i18n';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const PORT = Number(process.env.ROKID_PORT ?? 8787);
const token = process.env.ROKID_TOKEN;
const claudeBinary = process.env.CLAUDE_BINARY;
const skipPermissions = process.env.ROKID_SKIP_PERMISSIONS === '1';
const forceLang = process.env.ROKID_FORCE_LANG ? normalizeLang(process.env.ROKID_FORCE_LANG) : undefined;
const permissionToken = randomBytes(32).toString('hex');
const shellQuote = (value: string) => `'${value.replace(/'/g, `'\\''`)}'`;

// 写一份含 PreToolUse hook 的 settings:写文件/Bash 类工具放行决定外包给中继(中继再问眼镜)。
const hookScript = join(__dirname, 'permission-hook.mjs');
const settingsPath = join(tmpdir(), 'rokid-perm-settings.json');
writeFileSync(settingsPath, JSON.stringify({
  // 只读类联网工具静默放行(改不了 Mac,headless 下也不该卡确认)。
  permissions: { allow: ['WebSearch', 'WebFetch'] },
  hooks: {
    PreToolUse: [{
      matcher: 'Bash|Write|Edit|MultiEdit|NotebookEdit',
      hooks: [{ type: 'command', command: `ROKID_PERM_TOKEN=${permissionToken} node ${shellQuote(hookScript)}` }],
    }],
  },
}));

const sandboxDir = join(root, 'sandbox');
const stateDir = join(root, 'state');
mkdirSync(sandboxDir, { recursive: true });
mkdirSync(stateDir, { recursive: true });

const { http } = createRelayServer({
  sandboxDir,
  webDir: join(root, 'web'),
  stateDir,
  modelPath: join(root, 'models', 'ggml-small.bin'),
  token,
  forceLang,
  permissionToken,
  dictionaryDir: root,
  runner: (o) => runClaude({ ...o, binary: claudeBinary, ...runnerOptions({ skipPermissions, settingsPath }) }),
});

http.listen(PORT, () => {
  console.log(`Rokid relay 已启动: http://localhost:${PORT}`);
  console.log(`鉴权: ${token ? '已开启 (ROKID_TOKEN)' : '未开启 (本地直连)'}`);
  console.log(`language: ${forceLang ? `${forceLang} (forced by ROKID_FORCE_LANG)` : 'from client, default ko'}`);
  console.log(`permissions: ${skipPermissions ? 'bypassPermissions (ROKID_SKIP_PERMISSIONS=1, no glasses prompt)' : 'ask on glasses'}`);
  console.log(`sandbox: ${sandboxDir} | state: ${stateDir}`);
});
