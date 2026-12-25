import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ArcCopyButton } from '@arc-ng/ui';
import { highlight } from './highlight';

const LANGUAGE_NAMES: Readonly<Record<string, string>> = {
  bash: 'Terminal',
  css: 'CSS',
  html: 'HTML',
  json: 'JSON',
  sql: 'SQL',
  text: 'Text',
  ts: 'TypeScript',
};

/**
 * Highlighted code in an editor window, with line numbers and a copy button.
 * Content marked `codeTitle`, such as a file picker, replaces the title.
 */
@Component({
  selector: 'app-code-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton],
  host: { class: 'site-code block min-w-0 overflow-hidden rounded-xl border border-border', '[class.site-code-plain]': 'plain()' },
  template: `
    @if (!plain()) {
      <div class="flex min-h-11 items-center gap-3 border-b border-border ps-4 pe-2 text-sm text-muted-foreground">
        <span class="flex shrink-0 gap-2" aria-hidden="true">
          <span class="site-code-dot"></span><span class="site-code-dot"></span><span class="site-code-dot"></span>
        </span>
        <div class="min-w-0 flex-1">
          <ng-content select="[codeTitle]"><span class="block truncate font-mono">{{ title() }}</span></ng-content>
        </div>
        <arc-copy-button [value]="code()" variant="ghost" size="sm" [ariaLabel]="'Copy ' + title()" />
      </div>
    }
    <!-- Scrollable, so it must be reachable by keyboard. -->
    <pre
      tabindex="0"
      class="flex overflow-auto py-4 text-sm/6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      [class.max-h-128]="limitHeight()"
    >@if (numbers(); as numbers) {<span class="site-code-numbers" aria-hidden="true">{{ numbers }}</span>}<code class="flex-1 px-4" [innerHTML]="html()"></code></pre>
  `,
})
export class CodeBlock {
  /** Code to show and copy. */
  readonly code = input.required<string>();
  /** Language for highlighting: ts, html, bash, json, css or sql. */
  readonly language = input('text');
  /** File name or short description shown above the code. The language when empty. */
  readonly label = input('');
  /** Scrolls long code inside the block. */
  readonly limitHeight = input(false);
  /** Only the code, for use inside another panel. */
  readonly plain = input(false);
  /** Line numbers beside the code. A terminal never has them. */
  readonly numbered = input(true);

  protected readonly title = computed(() => this.label() || (LANGUAGE_NAMES[this.language()] ?? 'Code'));
  protected readonly html = computed(() => highlight(this.code(), this.language()));
  protected readonly numbers = computed(() =>
    this.language() === 'bash' || !this.numbered() ? '' : Array.from({ length: this.code().split('\n').length }, (_, i) => i + 1).join('\n'),
  );
}
