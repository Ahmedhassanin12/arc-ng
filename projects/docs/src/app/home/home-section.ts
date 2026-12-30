import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type HomeSectionLayout = 'split' | 'stacked' | 'quiet';

/**
 * One topic of the homepage with varied header rhythm:
 * - `split`: large heading at the left and a concise sentence at the right.
 * - `stacked`: heading and sentence stacked left with an optional action at the right.
 * - `quiet`: compact heading beside factual content such as questions.
 */
@Component({
  selector: 'app-home-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block border-t border-border' },
  template: `
    <section
      class="site-container scroll-mt-16"
      [class]="mode() === 'quiet' ? 'grid gap-x-16 gap-y-8 py-14 lg:grid-cols-[20rem_minmax(0,1fr)] lg:py-20' : 'py-14 lg:py-24'"
      [attr.aria-labelledby]="name()"
    >
      <header class="site-rise" [class]="headerClass()">
        <div [class]="mode() === 'stacked' ? 'min-w-0' : 'contents'">
          <h2
            [id]="name()"
            class="font-semibold text-balance"
            [class]="mode() === 'quiet' ? 'text-figure' : mode() === 'stacked' ? 'max-w-[28ch] text-headline' : 'max-w-[22ch] text-headline'"
          >
            <span class="text-foreground">{{ title() }}</span>
            @if (mutedTitle(); as muted) {
              <span class="text-muted-foreground"> {{ muted }}</span>
            }
          </h2>
          @if (text()) {
            <p
              class="text-pretty text-muted-foreground"
              [class]="mode() === 'quiet' ? 'mt-3 max-w-[40ch] text-base/7' : mode() === 'stacked' ? 'mt-3 max-w-[58ch] text-base/7' : 'max-w-[46ch] text-base/7 lg:pb-1'"
            >
              {{ text() }}
            </p>
          }
        </div>
        <div [class]="mode() === 'quiet' ? 'mt-4 empty:hidden' : mode() === 'stacked' ? 'shrink-0 empty:hidden lg:pb-1' : 'empty:hidden lg:col-start-2'">
          <ng-content select="[sectionAction]" />
        </div>
      </header>
      <div class="site-rise min-w-0"><ng-content /></div>
    </section>
  `,
})
export class HomeSection {
  /** Used as the id of the heading. */
  readonly name = input.required<string>();
  /** Primary dark/foreground part of the section heading. */
  readonly title = input.required<string>();
  /** Optional secondary muted clause for editorial two-tone headings. */
  readonly mutedTitle = input<string>();
  /** What it shows, in a sentence or two. */
  readonly text = input<string>();
  /** Small heading beside the content (kept for backward compatibility). */
  readonly quiet = input(false);
  /** Header arrangement mode for section rhythm. */
  readonly layout = input<HomeSectionLayout>();

  protected readonly mode = computed<HomeSectionLayout>(() => this.layout() ?? (this.quiet() ? 'quiet' : 'split'));

  protected readonly headerClass = computed(() => {
    const mode = this.mode();
    if (mode === 'quiet') return '';
    if (mode === 'stacked') return 'mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 lg:mb-10';
    return 'mb-8 grid items-end gap-x-12 gap-y-4 lg:mb-12 lg:grid-cols-[minmax(0,1fr)_28rem]';
  });
}
