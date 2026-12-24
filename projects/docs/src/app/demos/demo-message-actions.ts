import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { ArcCopyButton, HlmButtonImports, HlmDropdownMenuImports, HlmTooltipImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight, lucideEllipsis, lucideRefreshCw, lucideThumbsDown, lucideThumbsUp } from '@ng-icons/lucide';

export type MessageRating = 'helpful' | 'not-helpful';
export interface MessageMenuAction {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
}

/** Independently authored demo-only preview for the `message-actions` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-message-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton, HlmButtonImports, HlmDropdownMenuImports, HlmTooltipImports, NgIcon],
  providers: [provideIcons({ lucideChevronLeft, lucideChevronRight, lucideEllipsis, lucideRefreshCw, lucideThumbsDown, lucideThumbsUp })],
  host: { class: 'block min-w-0' },
  template: `
    <div class="-ms-2 flex flex-wrap items-center gap-0.5 text-sm text-muted-foreground" role="group" [attr.aria-label]="label()">
      @if (versionCount() > 1) {
        <button hlmBtn variant="ghost" size="icon-sm" type="button" aria-label="Earlier draft" [disabled]="disabled() || version() <= 1" (click)="version.set(version() - 1)">
          <ng-icon name="lucideChevronLeft" class="rtl:rotate-180" aria-hidden="true" />
        </button>
        <span class="tabular-nums" aria-live="polite">{{ version() }} of {{ versionCount() }}</span>
        <button hlmBtn variant="ghost" size="icon-sm" type="button" aria-label="Later draft" [disabled]="disabled() || version() >= versionCount()" (click)="version.set(version() + 1)">
          <ng-icon name="lucideChevronRight" class="rtl:rotate-180" aria-hidden="true" />
        </button>
      }
      <arc-copy-button [value]="text()" variant="ghost" size="icon" class="[&_button]:size-8" ariaLabel="Copy the reply" hlmTooltip="Copy" [disabled]="disabled()" (copied)="copied.emit()" />
      @if (canRetry()) {
        <button hlmBtn variant="ghost" size="icon-sm" type="button" hlmTooltip="Write another draft" aria-label="Write another draft" [disabled]="disabled()" (click)="retry.emit()">
          <ng-icon name="lucideRefreshCw" aria-hidden="true" />
        </button>
      }
      @if (canRate()) {
        @for (vote of votes; track vote.value) {
          <button
            hlmBtn
            variant="ghost"
            size="icon-sm"
            type="button"
            [hlmTooltip]="vote.label"
            [attr.aria-label]="vote.label"
            [attr.aria-pressed]="rating() === vote.value"
            [class]="rating() === vote.value ? 'bg-accent text-primary' : ''"
            [disabled]="disabled()"
            (click)="rating.set(rating() === vote.value ? null : vote.value)"
          >
            <ng-icon [name]="vote.icon" aria-hidden="true" />
          </button>
        }
      }
      @if (menuActions().length) {
        <button hlmBtn variant="ghost" size="icon-sm" type="button" aria-label="More actions" [disabled]="disabled()" [hlmDropdownMenuTrigger]="more">
          <ng-icon name="lucideEllipsis" aria-hidden="true" />
        </button>
        <ng-template #more>
          <hlm-dropdown-menu class="w-52">
            @for (action of menuActions(); track action.id) {
              <button hlmDropdownMenuItem type="button" (triggered)="actionSelect.emit(action)">
                @if (action.icon) {
                  <ng-icon [svg]="action.icon" aria-hidden="true" />
                }
                {{ action.label }}
              </button>
            }
          </hlm-dropdown-menu>
        </ng-template>
      }
      <span class="ms-2" role="status">{{ rating() ? 'Thanks for telling us' : '' }}</span>
    </div>
  `,
})
export class DemoMessageActions {
  /** Text the copy button copies. */
  readonly text = input.required<string>();
  /** Accessible name of the row. */
  readonly label = input('Reply actions');
  /** Shows the button that asks for a new reply. */
  readonly canRetry = input(true);
  /** Shows the rating buttons. */
  readonly canRate = input(true);
  /** How many versions exist. Paging shows from 2. */
  readonly versionCount = input(1);
  /** Extra actions, shown in a menu. */
  readonly menuActions = input<readonly MessageMenuAction[]>([]);
  /** Turns off every action. */
  readonly disabled = input(false);
  /** Rating of the reply. */
  readonly rating = model<MessageRating | null>(null);
  /** Version shown, starting at 1. */
  readonly version = model(1);

  /** Emits after the text was copied. */
  readonly copied = output<void>();
  /** Emits when a new reply is wanted. */
  readonly retry = output<void>();
  /** Emits the chosen menu action. */
  readonly actionSelect = output<MessageMenuAction>();

  protected readonly votes = [
    { value: 'helpful' as const, label: 'Good reply', icon: 'lucideThumbsUp' },
    { value: 'not-helpful' as const, label: 'Bad reply', icon: 'lucideThumbsDown' },
  ];
}

const DRAFTS = [
  'Churn rose to 2.1% because 6 customers on the Starter plan did not renew.',
  'Six Starter customers left this month, which moved churn to 2.1%. No Growth or Business customer left.',
  'Churn is 2.1%. All 6 customers who left were on Starter, and 4 of them had not signed in for 30 days.',
];

/** The actions below a reply with a few drafts. */
@Component({
  selector: 'app-demo-reply',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoMessageActions],
  host: { class: 'block min-w-0' },
  template: `
    <section class="mx-auto max-w-2xl" aria-label="Demo reply">
      <p class="ms-auto mb-6 w-fit rounded-xl bg-accent px-4 py-2.5 text-base/7">Why did churn go up?</p>
      <p class="min-h-28 text-base/7 sm:min-h-14" aria-live="polite">{{ draft() }}</p>
      <app-demo-message-actions class="mt-2" [text]="draft()" [canRetry]="written() < 3" [versionCount]="written()" [(version)]="version" (retry)="another()" />
    </section>
  `,
})
export class DemoReply {
  protected readonly written = signal(2);
  protected readonly version = signal(2);
  protected readonly draft = computed(() => DRAFTS[this.version() - 1]);

  protected another(): void {
    this.written.update((count) => count + 1);
    this.version.set(this.written());
  }
}
