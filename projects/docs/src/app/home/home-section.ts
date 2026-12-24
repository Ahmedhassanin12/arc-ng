import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * One band of the homepage, as wide as the window. A line separates it from the one before, and
 * every second one is `raised`, so it is clear where a topic starts and ends.
 */
@Component({
  selector: 'app-home-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block border-t border-border', '[class.bg-card]': 'raised()' },
  template: `
    <section class="site-container py-12 lg:py-16" [attr.aria-labelledby]="name()">
      <header class="site-rise mb-8 grid items-end gap-x-16 gap-y-3 lg:grid-cols-2">
        <h2 [id]="name()" class="max-w-[22ch] text-headline font-semibold text-balance">{{ title() }}</h2>
        <div class="max-w-[56ch] text-base/7 text-muted-foreground">
          <p>{{ text() }}</p>
          <ng-content select="[sectionLink]" />
        </div>
      </header>
      <div class="site-rise"><ng-content /></div>
    </section>
  `,
})
export class HomeSection {
  /** Used as the id of the heading. */
  readonly name = input.required<string>();
  /** Heading of the band. */
  readonly title = input.required<string>();
  /** What it shows, in a sentence or two. */
  readonly text = input.required<string>();
  /** Sits on the lighter surface. */
  readonly raised = input(false);
}
