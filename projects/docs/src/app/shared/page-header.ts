import { ChangeDetectionStrategy, Component, effect, inject, input } from '@angular/core';
import { Meta } from '@angular/platform-browser';

/** Top of a page about the product: its name, one sentence, and at most one action. The same height everywhere. */
@Component({
  selector: 'app-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block border-b border-border' },
  template: `
    <header class="site-container flex flex-wrap items-end justify-between gap-x-10 gap-y-5 py-8 lg:py-10">
      <div class="max-w-[68ch]">
        <div class="flex items-center gap-3">
          <h1 class="text-display font-semibold">{{ title() }}</h1>
          <ng-content select="[headerBadge]" />
        </div>
        <p class="mt-2 text-base/7 text-muted-foreground">{{ text() }}</p>
      </div>
      <ng-content />
    </header>
  `,
})
export class PageHeader {
  /** Name of the page. */
  readonly title = input.required<string>();
  /** What the page is for, in a sentence or two. */
  readonly text = input.required<string>();

  constructor() {
    const meta = inject(Meta);
    // Search engines and link previews show the same sentence.
    effect(() => meta.updateTag({ name: 'description', content: this.text() }));
  }
}
