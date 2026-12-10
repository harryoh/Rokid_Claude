export type Lang = 'zh' | 'en' | 'ko';

/** Any input to a Lang; anything but en/zh is Korean (this fork's default). */
export function normalizeLang(s: unknown): Lang {
  return s === 'en' ? 'en' : s === 'zh' ? 'zh' : 'ko';
}

export interface Tr {
  whisperLang: string;
  whisperPrompt: string | null;
  permOnce: string;
  permKind: string;
  permDeny: string;
  modelCancel: string;
  /** Appended to Claude's system prompt for this language; null = none. */
  replyHint: string | null;
  verb(tool: string): string;
}

const ZH: Tr = {
  whisperLang: 'zh',
  whisperPrompt: '以下是普通话句子的简体中文转写。',
  permOnce: '允许一次', permKind: '这类都允许', permDeny: '拒绝',
  modelCancel: '取消',
  replyHint: null,
  verb: (t) => (t === 'Bash' ? '运行' : t === 'Write' || t === 'Edit' ? '写' : t),
};

const EN: Tr = {
  whisperLang: 'en',
  whisperPrompt: null,
  permOnce: 'Allow once', permKind: 'Allow this kind', permDeny: 'Deny',
  modelCancel: 'Cancel',
  replyHint: null,
  verb: (t) => (t === 'Bash' ? 'Run' : t === 'Write' || t === 'Edit' ? 'Write' : t),
};

const KO: Tr = {
  whisperLang: 'ko',
  whisperPrompt: '다음은 한국어 문장의 받아쓰기입니다.',
  permOnce: '이번만 허용', permKind: '이 종류 모두 허용', permDeny: '거부',
  modelCancel: '취소',
  replyHint: 'The user talks to you in Korean through smart glasses and reads your replies on a small heads-up display. Always reply in Korean, and keep replies short.',
  verb: (t) => (t === 'Bash' ? '실행' : t === 'Write' || t === 'Edit' ? '쓰기' : t),
};

export function tr(lang: Lang): Tr {
  return lang === 'en' ? EN : lang === 'ko' ? KO : ZH;
}
