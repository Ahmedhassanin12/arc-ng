import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * One topic of the homepage. The loud ones all start the same way, a large heading at the left and a
 * sentence at the right, above what they show. The `quiet` ones, for facts people look up, put a
 * small heading beside it.
 */
@Component({
  selector: 'app-home-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section
      class="site-container"
      [class]="quiet() ? 'grid gap-x-16 gap-y-8 border-t border-border py-14 lg:grid-cols-[20rem_minmax(0,1fr)] lg:py-20' : 'py-12 lg:py-20'"
      [attr.aria-labelledby]="name()"
    >
      <header class="site-rise" [class]="quiet() ? '' : 'mb-8 grid items-end gap-x-12 gap-y-4 lg:mb-12 lg:grid-cols-[minmax(0,1fr)_26rem]'">
        <h2 [id]="name()" class="font-semibold text-balance" [class]="quiet() ? 'text-figure' : 'max-w-[18ch] text-headline'">{{ title() }}</h2>
        @if (text()) {
          <p class="max-w-[48ch] text-pretty text-muted-foreground" [class]="quiet() ? 'mt-3 text-base/7' : 'text-base/7 lg:pb-1'">{{ text() }}</p>
        }
        <ng-content select="[sectionAction]" />
      </header>
      <div class="site-rise min-w-0"><ng-content /></div>
    </section>
  `,
})
export class HomeSection {
  /** Used as the id of the heading. */
  readonly name = input.required<string>();
  /** Heading of the topic. */
  readonly title = input.required<string>();
  /** What it shows, in a sentence or two. */
  readonly text = input<string>();
  /** Small heading beside the content. */
  readonly quiet = input(false);
}
