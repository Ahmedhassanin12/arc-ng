import { describe, expect, it } from 'vitest';
import { highlight } from './highlight';

const textOf = (html: string): string => {
  const element = document.createElement('div');
  element.innerHTML = html;
  return element.textContent ?? '';
};

describe('highlight', () => {
  it('never changes the code itself', () => {
    const code = "const a = '<b>' && \"x\"; // done\n@Component({ template: `<p class=\"x\">{{ a }}</p>` })";
    for (const language of ['ts', 'html', 'css', 'json', 'bash', 'sql', 'text']) expect(textOf(highlight(code, language))).toBe(code);
  });

  it('escapes markup, so code cannot run on the page', () => {
    expect(highlight('<img src=x onerror=alert(1)>', 'text')).not.toContain('<img');
    expect(highlight('`<script>alert(1)</script>`', 'ts')).not.toContain('<script');
  });

  it('marks HTML inside an Angular template', () => {
    expect(highlight('template: `<p>Hi</p>`', 'ts')).toContain('<span class="code-tag">p</span>');
  });
});
