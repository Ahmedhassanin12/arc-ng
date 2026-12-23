import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ArcCopyButton, HlmButtonImports, HlmTooltipImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight, lucideRefreshCw, lucideThumbsDown, lucideThumbsUp } from '@ng-icons/lucide';

const DRAFTS = [
  'Churn rose to 2.1% because 6 customers on the Starter plan did not renew.',
  'Six Starter customers left this month, which moved churn to 2.1%. No Growth or Business customer left.',
  'Churn is 2.1%. All 6 customers who left were on Starter, and 4 of them had not signed in for 30 days.',
];

/** Independently authored demo-only preview for the `message-actions` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-message-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton, HlmButtonImports, HlmTooltipImports, NgIcon],
  providers: [provideIcons({ lucideChevronLeft, lucideChevronRight, lucideRefreshCw, lucideThumbsDown, lucideThumbsUp })],
  host: { class: 'block min-w-0' },
  template: `
    <section class="mx-auto max-w-2xl" aria-label="Demo reply">
      <p class="ms-auto mb-6 w-fit rounded-xl bg-accent px-4 py-2.5 text-base/7">Why did churn go up?</p>
      <p class="min-h-28 text-base/7 sm:min-h-14" aria-live="polite">{{ draft() }}</p>
      <div class="mt-2 -ms-2 flex flex-wrap items-center gap-0.5 text-sm text-muted-foreground">
        <button hlmBtn variant="ghost" size="icon-sm" type="button" aria-label="Earlier draft" [disabled]="page() === 0" (click)="page.set(page() - 1)">
          <ng-icon name="lucideChevronLeft" aria-hidden="true" />
        </button>
        <span class="tabular-nums">{{ page() + 1 }} of {{ written() }}</span>
        <button hlmBtn variant="ghost" size="icon-sm" type="button" aria-label="Later draft" [disabled]="page() === written() - 1" (click)="page.set(page() + 1)">
          <ng-icon name="lucideChevronRight" aria-hidden="true" />
        </button>
        <arc-copy-button [value]="draft()" variant="ghost" size="icon" class="[&_button]:size-8" ariaLabel="Copy the reply" hlmTooltip="Copy" />
        <button hlmBtn variant="ghost" size="icon-sm" type="button" hlmTooltip="Write another draft" aria-label="Write another draft" [disabled]="written() === total" (click)="another()">
          <ng-icon name="lucideRefreshCw" aria-hidden="true" />
        </button>
        <button hlmBtn variant="ghost" size="icon-sm" type="button" hlmTooltip="Good reply" aria-label="Good reply" [attr.aria-pressed]="vote() === 'good'" [class]="vote() === 'good' ? 'bg-accent text-primary' : ''" (click)="cast('good')">
          <ng-icon name="lucideThumbsUp" aria-hidden="true" />
        </button>
        <button hlmBtn variant="ghost" size="icon-sm" type="button" hlmTooltip="Bad reply" aria-label="Bad reply" [attr.aria-pressed]="vote() === 'bad'" [class]="vote() === 'bad' ? 'bg-accent text-primary' : ''" (click)="cast('bad')">
          <ng-icon name="lucideThumbsDown" aria-hidden="true" />
        </button>
        <span class="ms-2" role="status">{{ vote() ? 'Thanks for telling us' : '' }}</span>
      </div>
    </section>
  `,
})
export class DemoMessageActions {
  protected readonly total = DRAFTS.length;
  protected readonly written = signal(2);
  protected readonly page = signal(1);
  protected readonly vote = signal<'good' | 'bad' | null>(null);
  protected readonly draft = computed(() => DRAFTS[this.page()]);

  protected another(): void {
    this.written.update((count) => count + 1);
    this.page.set(this.written() - 1);
  }

  protected cast(vote: 'good' | 'bad'): void {
    this.vote.update((current) => (current === vote ? null : vote));
  }
}
