const escapeHtml = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

type Kind =
  | 'attribute'
  | 'comment'
  | 'decorator'
  | 'function'
  | 'keyword'
  | 'number'
  | 'property'
  | 'punctuation'
  | 'string'
  | 'tag'
  | 'type';

const as =
  (kind: Kind) =>
  (text: string): string =>
    `<span class="code-${kind}">${escapeHtml(text)}</span>`;

type Rule = readonly [pattern: string, render: (text: string) => string];

/** Applies the first rule that matches at each position, and escapes everything in between. */
function tokenize(code: string, rules: readonly Rule[]): string {
  const pattern = new RegExp(rules.map(([source]) => `(${source})`).join('|'), 'g');
  let html = '';
  let end = 0;
  for (const match of code.matchAll(pattern)) {
    html += escapeHtml(code.slice(end, match.index));
    const rule = rules[match.slice(1).findIndex((group) => group !== undefined)];
    html += rule[1](match[0]);
    end = match.index + match[0].length;
  }
  return html + escapeHtml(code.slice(end));
}

const NUMBER: Rule = ['(?<![\\w$#-])\\d[\\d_]*(?:\\.\\d+)?', as('number')];
const QUOTED: Rule = ["'(?:\\\\.|[^'\\\\\\n])*'|\"(?:\\\\.|[^\"\\\\\\n])*\"", as('string')];

const KEYWORDS =
  'import|export|from|const|let|class|interface|type|extends|implements|return|if|else|for|of|new|readonly|public|private|protected|static|function|this|true|false|null|undefined|typeof|keyof|async|await|switch|case|default|as|in|void|string|number|boolean|unknown';

const SCRIPT_RULES: readonly Rule[] = [
  ['//[^\\n]*|/\\*[\\s\\S]*?\\*/', as('comment')],
  // Angular templates are HTML inside a string.
  [
    '`(?:\\\\.|[^`\\\\])*`',
    (text) => (/<[a-z]/i.test(text) ? tokenize(text, MARKUP_RULES) : as('string')(text)),
  ],
  QUOTED,
  ['@[A-Z]\\w*', as('decorator')],
  // Names of object keys and members come first, because words such as "default" are also keywords.
  ['(?<![\\w$.])[a-z_$][\\w$]*(?=\\??:(?!:))|(?<=\\.)[a-z_$][\\w$]*(?![\\w$]*\\s*\\()', as('property')],
  [`(?<![\\w$.])(?:${KEYWORDS})(?![\\w$])`, as('keyword')],
  ['(?<![\\w$])[a-z_$][\\w$]*(?=(?:<[\\w\\s|\\[\\],\'"]+>)?\\()', as('function')],
  ['(?<![\\w$])[A-Z][\\w$]*', as('type')],
  NUMBER,
  ['=>|[{}()\\[\\];,.:?=+*/&|!<>-]+', as('punctuation')],
];

/** Inside one HTML tag. */
const TAG_RULES: readonly Rule[] = [
  ['^</?[a-zA-Z][\\w-]*', (text) => as('punctuation')(text.match(/^<\/?/)![0]) + as('tag')(text.replace(/^<\/?/, ''))],
  ['"[^"]*"|\'[^\']*\'', as('string')],
  ['[*#(\\[@]*[a-zA-Z][\\w.:-]*[)\\]]*', as('attribute')],
  ['=|/?>', as('punctuation')],
];

const MARKUP_RULES: readonly Rule[] = [
  ['<!--[\\s\\S]*?-->', as('comment')],
  ['</?[a-zA-Z][\\w-]*(?:[^<>"\']|"[^"]*"|\'[^\']*\')*>', (text) => tokenize(text, TAG_RULES)],
  ['\\{\\{[\\s\\S]*?\\}\\}', (text) => tokenize(text, SCRIPT_RULES)],
  ['@(?:if|else|for|empty|switch|case|default|let|defer|placeholder)\\b', as('keyword')],
];

const RULES: Readonly<Record<string, readonly Rule[]>> = {
  ts: SCRIPT_RULES,
  html: MARKUP_RULES,
  bash: [
    ['(?<=^|\\n)#[^\\n]*', as('comment')],
    ['(?<=^|\\n)[\\w./-]+', as('function')],
    ['(?<=\\s)--?[\\w-]+', as('attribute')],
    QUOTED,
  ],
  json: [['"[^"]*"(?=\\s*:)', as('property')], ['"[^"]*"', as('string')], ['\\b(?:true|false|null)\\b', as('keyword')], NUMBER, ['[{}\\[\\],:]+', as('punctuation')]],
  css: [
    ['/\\*[\\s\\S]*?\\*/', as('comment')],
    QUOTED,
    ['@[\\w-]+', as('keyword')],
    ['--[\\w-]+|[a-z-]+(?=\\s*:)', as('property')],
    ['[\\w-]+(?=\\()', as('function')],
    NUMBER,
    ['[{}();:,]+', as('punctuation')],
  ],
  sql: [
    ['--[^\\n]*', as('comment')],
    QUOTED,
    ['\\b(?:select|from|where|and|or|order|by|group|desc|asc|join|on|limit|as|count|sum)\\b', as('keyword')],
    NUMBER,
  ],
};

/** Returns escaped HTML with `code-*` classes, styled in `styles.css`. */
export function highlight(code: string, language: string): string {
  return tokenize(code, RULES[language] ?? [['(?!)', escapeHtml]]);
}
