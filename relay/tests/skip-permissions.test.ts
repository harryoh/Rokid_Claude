import { describe, it, expect } from 'vitest';
import { buildArgs, runnerOptions } from '../src/claude-runner';

const at = (a: string[], flag: string) => a[a.indexOf(flag) + 1];

describe('skip permissions option', () => {
  it('default mode asks through the permission hook', () => {
    const o = runnerOptions({ skipPermissions: false, settingsPath: '/tmp/s.json' });
    const a = buildArgs({ prompt: 'p', cwd: '/', ...o });
    expect(at(a, '--permission-mode')).toBe('default');
    expect(at(a, '--settings')).toBe('/tmp/s.json');
  });
  it('skip mode bypasses permissions and drops the hook settings', () => {
    const o = runnerOptions({ skipPermissions: true, settingsPath: '/tmp/s.json' });
    const a = buildArgs({ prompt: 'p', cwd: '/', ...o });
    expect(at(a, '--permission-mode')).toBe('bypassPermissions');
    expect(a).not.toContain('--settings');
  });
});
