import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ArcCopyButton } from '@arc-ng/ui';
import { highlight } from './highlight';

/** Highlighted code with a copy button. */
@Component({
  selector: 'app-code-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton],
  host: { class: 'relative block min-w-0 rounded-lg border bg-card' },
  template: `
    @if (label()) {
      <div class="flex min-h-11 items-center justify-between gap-3 border-b ps-4 pe-2 text-sm text-muted-foreground">
        <span class="truncate">{{ label() }}</span>
        <arc-copy-button [value]="code()" variant="ghost" size="sm" [ariaLabel]="'Copy ' + label()" />
      </div>
    } @else {
      <arc-copy-button
        class="absolute end-2 top-2 rounded-md bg-card"
        [value]="code()"
        variant="ghost"
        size="sm"
        label=""
        copiedLabel=""
        errorLabel=""
        ariaLabel="Copy code"
      />
    }
    <!-- Scrollable, so it must be reachable by keyboard. -->
    <pre
      tabindex="0"
      class="overflow-auto rounded-lg p-4 text-sm/6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      [class.max-h-128]="limitHeight()"
      [class.pe-14]="!label()"
    ><code [innerHTML]="html()"></code></pre>
  `,
})
export class CodeBlock {
  /** Code to show and copy. */
  readonly code = input.required<string>();
  /** Language for highlighting: ts, html, bash, json or css. */
  readonly language = input('text');
  /** File name or short description shown above the code. */
  readonly label = input('');
  /** Scrolls long code inside the block. */
  readonly limitHeight = input(false);

  protected readonly html = computed(() => highlight(this.code(), this.language()));
}
