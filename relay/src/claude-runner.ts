import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import type { Readable } from 'node:stream';
import { translateEvent, type AgentEvent } from './events';

/** 把子进程 stdout 按行解析为 AgentEvent 流。可独立测试。 */
export async function* parseEventStream(stdout: Readable): AsyncGenerator<AgentEvent> {
  const rl = createInterface({ input: stdout, crlfDelay: Infinity });
  for await (const line of rl) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      continue;
    }
    for (const e of translateEvent(parsed)) yield e;
  }
}

export interface RunOptions {
  prompt: string;
  cwd: string;
  sessionId?: string;
  binary?: string;
  settingsPath?: string;
  model?: string;
  appendSystemPrompt?: string;
  permissionMode?: 'default' | 'bypassPermissions';
}

export interface RunHandle {
  events: AsyncIterable<AgentEvent>;
  stop: () => void;
}

/**
 * Permission handling for a run. Default: Claude's own `default` mode plus the PreToolUse hook that asks the
 * glasses. skipPermissions (ROKID_SKIP_PERMISSIONS=1): `bypassPermissions` and no hook — hooks still fire in
 * bypass mode, so the hook settings must be left out or the glasses would still be asked.
 */
export function runnerOptions(o: { skipPermissions: boolean; settingsPath: string }): Pick<RunOptions, 'permissionMode' | 'settingsPath'> {
  return o.skipPermissions
    ? { permissionMode: 'bypassPermissions', settingsPath: undefined }
    : { permissionMode: 'default', settingsPath: o.settingsPath };
}

export function buildArgs(opts: RunOptions): string[] {
  const args = [
    '-p', opts.prompt,
    '--output-format', 'stream-json',
    '--verbose',
    '--permission-mode', opts.permissionMode ?? 'default',
  ];
  if (opts.model) args.push('--model', opts.model);
  if (opts.settingsPath) args.push('--settings', opts.settingsPath);
  if (opts.appendSystemPrompt) args.push('--append-system-prompt', opts.appendSystemPrompt);
  if (opts.sessionId) args.push('--resume', opts.sessionId);
  return args;
}

/** 拉起 Claude Code(headless stream-json),返回事件流 + 打断句柄。 */
export function runClaude(opts: RunOptions): RunHandle {
  const args = buildArgs(opts);

  const child = spawn(opts.binary ?? 'claude', args, {
    cwd: opts.cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stderr.on('data', (d: Buffer) => process.stderr.write(`[claude stderr] ${d}`));

  return {
    events: parseEventStream(child.stdout),
    stop() {
      if (child.exitCode === null && child.signalCode === null) {
        child.kill('SIGTERM');
        setTimeout(() => {
          if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
        }, 5000);
      }
    },
  };
}
