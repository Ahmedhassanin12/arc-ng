const escapeHtml = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const mark = (kind: 'keyword' | 'string' | 'comment' | 'name', text: string): string =>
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

const asComment = (text: string) => mark('comment', text);
const asString = (text: string) => mark('string', text);
const asKeyword = (text: string) => mark('keyword', text);

const HTML_RULES: readonly Rule[] = [
  ['<!--[\\s\\S]*?-->', asComment],
  ['</?[a-zA-Z][\\w-]*', (text) => escapeHtml(text.match(/^<\/?/)![0]) + mark('name', text.replace(/^<\/?/, ''))],
  ['"[^"]*"', asString],
  ['@(?:if|else|for|empty|switch|case|default|let|defer)\\b', asKeyword],
];

const KEYWORDS =
  'import|export|from|const|let|class|interface|type|extends|implements|return|if|else|for|of|new|readonly|public|private|protected|static|function|this|true|false|null|undefined|typeof|async|await|switch|case|default|as|in';

const TS_RULES: readonly Rule[] = [
  ['//[^\\n]*|/\\*[\\s\\S]*?\\*/', asComment],
  // Angular templates are HTML inside a string.
  ['`(?:\\\\.|[^`\\\\])*`', (text) => (/<[a-z]/i.test(text) ? tokenize(text, HTML_RULES) : asString(text))],
  ["'(?:\\\\.|[^'\\\\\\n])*'|\"(?:\\\\.|[^\"\\\\\\n])*\"", asString],
  [`(?<![\\w$.])(?:${KEYWORDS})(?![\\w$])`, asKeyword],
  ['@[A-Z]\\w*', asKeyword],
];

const RULES: Readonly<Record<string, readonly Rule[]>> = {
  ts: TS_RULES,
  html: HTML_RULES,
  bash: [['^#[^\\n]*|(?<=\\n)#[^\\n]*', asComment]],
  json: [['"[^"]*"(?=\\s*:)', (text) => mark('name', text)], ['"[^"]*"', asString]],
  css: [['/\\*[\\s\\S]*?\\*/', asComment], ['"[^"]*"', asString], ['@[\\w-]+', asKeyword], ['--[\\w-]+', (text) => mark('name', text)]],
};

/** Returns escaped HTML with `code-*` classes, styled in `styles.css`. */
export function highlight(code: string, language: string): string {
  return tokenize(code, RULES[language] ?? [['(?!)', escapeHtml]]);
}
