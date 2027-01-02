import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { HlmAccordionImports, HlmButtonImports, HlmInputImports, HlmSkeletonImports } from '@arc-ng/ui';

export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
  readonly category?: string;
}

/** Written for the website only, to show what the Pro block looks like. It shares no code with it. */
@Component({
  selector: 'app-demo-faq-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAccordionImports, HlmButtonImports, HlmInputImports, HlmSkeletonImports],
  host: { class: '@container block' },
  template: `
    <div class="flex flex-col gap-10 @3xl:flex-row">
      <aside class="shrink-0 space-y-6 @3xl:w-2/5">
        <h2 class="text-section font-semibold">{{ title() }}</h2>
        <p class="text-base/7 text-muted-foreground">{{ description() }}</p>
        @if (supportLabel()) {
          <div>
            <div class="scene-sky relative isolate overflow-hidden rounded-xl px-5 pt-44 pb-5">
              <div class="scene-world absolute inset-x-[-150%] top-24 aspect-square" aria-hidden="true"></div>
              <div class="relative">
                <b class="text-title font-semibold">{{ supportTitle() }}</b>
                <p class="mt-1 mb-4">{{ supportText() }}</p>
                <button hlmBtn type="button" class="raised-brand" (click)="supportClick.emit()">{{ supportLabel() }}</button>
              </div>
            </div>
          </div>
        }
      </aside>
      <div class="min-w-0 flex-1 space-y-5">
        @if (loading()) {
          <hlm-skeleton class="h-80 rounded-xl" />
        } @else {
          @if (searchable()) {
            <input hlmInput type="search" class="h-11 bg-card" aria-label="Search questions" placeholder="Search questions" [value]="query()" (input)="query.set($any($event.target).value)" />
          }
          @if (topics().length) {
            <div class="flex flex-wrap gap-2" role="group" aria-label="Topic">
              @for (topic of topics(); track topic) {
                <button
                  type="button"
                  class="min-h-8 cursor-pointer rounded-full border px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                  [class]="category() === topic ? 'border-transparent bg-brand text-brand-foreground hover:bg-brand-hover' : 'border-border hover:bg-hover active:bg-accent'"
                  [attr.aria-pressed]="category() === topic"
                  (click)="category.set(topic)"
                >{{ topic === 'all' ? 'All' : topic }}</button>
              }
            </div>
          }
          @if (found().length) {
            <hlm-accordion class="text-base">
              @for (item of found(); track item.id) {
                <hlm-accordion-item [opened]="item === items()[0]">
                  <hlm-accordion-trigger>{{ item.question }}</hlm-accordion-trigger>
                  <hlm-accordion-content>{{ item.answer }}</hlm-accordion-content>
                </hlm-accordion-item>
              }
            </hlm-accordion>
          } @else {
            <div class="space-y-4 rounded-xl bg-muted p-12 text-center">
              <p>{{ emptyLabel() }}</p>
              @if (items().length) {
                <button hlmBtn variant="outline" type="button" (click)="query.set(''); category.set('all')">Show all questions</button>
              }
            </div>
          }
        }
      </div>
    </div>
  `,
})
export class DemoFaqSection {
  readonly title = input('Frequently asked questions');
  readonly description = input<string>();
  readonly items = input.required<readonly FaqItem[]>();
  readonly searchable = input(true);
  readonly supportTitle = input('Still have questions?');
  readonly supportText = input<string>();
  readonly supportLabel = input('Contact support');
  readonly loading = input(false);
  readonly emptyLabel = input('No questions match your search.');
  readonly query = model('');
  readonly category = model('all');
  readonly supportClick = output<void>();

  protected readonly topics = computed(() => {
    const names = new Set(this.items().flatMap((item) => item.category ?? []));
    return names.size > 1 ? ['all', ...names] : [];
  });

  protected readonly found = computed(() => {
    const words = this.query().trim().toLowerCase();
    return this.items().filter(
      (item) => (this.category() === 'all' || item.category === this.category()) && (item.question + ' ' + item.answer).toLowerCase().includes(words),
    );
  });
}
