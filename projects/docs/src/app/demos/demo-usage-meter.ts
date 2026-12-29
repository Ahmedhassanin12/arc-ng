import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { HlmButtonImports, HlmPopoverImports, HlmSkeletonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideTriangleAlert } from '@ng-icons/lucide';

export interface UsageSegment {
  readonly id: string;
  readonly label: string;
  readonly value: number;
}
export interface UsageDetail {
  readonly label: string;
  readonly value: string;
}

/** Independently authored demo-only preview for the `usage-meter` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-usage-meter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmPopoverImports, HlmSkeletonImports, NgIcon, NgTemplateOutlet],
  providers: [provideIcons({ lucideCircleAlert, lucideTriangleAlert })],
  host: { class: 'block min-w-0' },
  template: `
    @if (compact()) {
      <hlm-popover>
        <button hlmBtn hlmPopoverTrigger variant="ghost" size="sm" type="button" class="text-muted-foreground tabular-nums" [attr.aria-label]="title() + ': ' + percent() + '% used'">
          <svg viewBox="0 0 24 24" class="size-5 -rotate-90 fill-none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke-width="4" stroke="var(--accent)" />
            <circle cx="12" cy="12" r="9" stroke-width="4" pathLength="100" [attr.stroke]="ring()" [attr.stroke-dasharray]="share() + ' 100'" />
          </svg>
          {{ percent() }}%
        </button>
        <hlm-popover-content *hlmPopoverPortal class="w-80"><ng-container [ngTemplateOutlet]="full" /></hlm-popover-content>
      </hlm-popover>
    } @else {
      <section class="rounded-lg border border-border bg-card p-6 shadow-panel" [attr.aria-label]="title()">
        <ng-container [ngTemplateOutlet]="full" />
      </section>
    }

    <ng-template #full>
      <div class="text-sm">
        <h2 class="font-semibold">{{ title() }}</h2>
        @if (description()) {
          <p class="mt-1 text-muted-foreground">{{ description() }}</p>
        }
        @if (loading()) {
          <div class="mt-3 grid gap-4" role="status" aria-busy="true" aria-label="Loading usage">
            <hlm-skeleton class="h-9 w-40" />
            <hlm-skeleton class="h-2.5 w-full rounded-full" />
            <hlm-skeleton class="h-14 w-full" />
          </div>
        } @else {
          <p class="mt-3 text-muted-foreground">
            <span class="text-figure font-semibold text-foreground tabular-nums">{{ short(sum()) }}</span> of {{ short(limit()) }} {{ unit() }}
          </p>
          <div class="mt-3 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-accent" aria-hidden="true">
            @for (row of segments(); track row.id; let i = $index) {
              <span class="transition-[width] duration-(--duration-slow) ease-standard" [style.width.%]="(row.value / most()) * 100" [style.background]="'var(--chart-' + (i + 1) + ')'"></span>
            }
          </div>
          @if (sum()) {
            <dl class="mt-4 grid gap-2">
              @for (row of segments(); track row.id; let i = $index) {
                <div class="flex items-center gap-2">
                  <span class="size-2.5 rounded-xs" [style.background]="'var(--chart-' + (i + 1) + ')'" aria-hidden="true"></span>
                  <dt class="flex-1">{{ row.label }}</dt>
                  <dd class="tabular-nums">{{ short(row.value) }}</dd>
                </div>
              }
            </dl>
          } @else {
            <p class="mt-4 text-muted-foreground">{{ emptyLabel() }}</p>
          }
          @if (details().length) {
            <dl class="mt-4 grid gap-2 border-t border-border pt-4">
              @for (row of details(); track row.label) {
                <div class="flex justify-between gap-4">
                  <dt class="text-muted-foreground">{{ row.label }}</dt>
                  <dd class="tabular-nums">{{ row.value }}</dd>
                </div>
              }
            </dl>
          }
          <p class="mt-4 flex min-h-5 items-center gap-1.5" role="status" [class]="over() ? 'text-danger' : warns() ? 'text-warning' : 'text-muted-foreground'">
            @if (warns()) {
              <ng-icon [name]="over() ? 'lucideCircleAlert' : 'lucideTriangleAlert'" class="icon-4" aria-hidden="true" />
            }
            {{ over() ? 'Over the limit' : warns() ? 'Almost full' : 'Enough room left' }}
          </p>
          @if (actionLabel()) {
            <button hlmBtn class="mt-4 w-full" [variant]="warns() ? 'default' : 'outline'" type="button" (click)="action.emit()">{{ actionLabel() }}</button>
          }
        }
      </div>
    </ng-template>
  `,
})
export class DemoUsageMeter {
  /** What is being measured. */
  readonly title = input('Context');
  /** Supporting text, such as when the limit resets. */
  readonly description = input<string>();
  /** What uses the limit. */
  readonly segments = input.required<readonly UsageSegment[]>();
  /** The most that can be used. */
  readonly limit = input.required<number>();
  /** What is counted. */
  readonly unit = input('tokens');
  /** Percentage from which the meter warns. */
  readonly warnAt = input(80);
  /** Further totals. */
  readonly details = input<readonly UsageDetail[]>([]);
  /** Label of the button. */
  readonly actionLabel = input('');
  /** Text shown when nothing is used. */
  readonly emptyLabel = input('Nothing used yet.');
  /** Only a ring that opens the rest. */
  readonly compact = input(false);
  /** Placeholders while usage loads. */
  readonly loading = input(false);

  /** Emits when the button is pressed. */
  readonly action = output<void>();

  protected readonly sum = computed(() => this.segments().reduce((total, row) => total + row.value, 0));
  protected readonly most = computed(() => Math.max(this.limit(), this.sum(), 1));
  protected readonly percent = computed(() => (this.limit() > 0 ? Math.round((this.sum() / this.limit()) * 100) : 0));
  protected readonly share = computed(() => Math.min(100, this.percent()));
  protected readonly warns = computed(() => this.percent() >= this.warnAt());
  protected readonly over = computed(() => this.sum() > this.limit());
  protected readonly ring = computed(() => `var(--${this.over() ? 'danger' : this.warns() ? 'warning' : 'primary'})`);

  protected short(value: number): string {
    return value.toLocaleString('en-US', value >= 10_000 ? { notation: 'compact', maximumFractionDigits: 1 } : undefined);
  }
}

/** The meter of a chat that fills up while you add files. */
@Component({
  selector: 'app-demo-chat-context',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoUsageMeter, HlmButtonImports],
  host: { class: 'mx-auto block max-w-md min-w-0' },
  template: `
    <app-demo-usage-meter title="Context of this chat" [segments]="segments()" [limit]="200000" actionLabel="Summarise the chat" (action)="files.set(8000)" />
    <div class="mt-3" data-demo-only>
      <button hlmBtn variant="outline" size="sm" type="button" [disabled]="files() >= 104000" (click)="files.set(files() + 32000)">Add a file</button>
    </div>
  `,
})
export class DemoChatContext {
  protected readonly files = signal(72_000);
  protected readonly segments = computed(() => [
    { id: 'messages', label: 'Messages', value: 46_000 },
    { id: 'files', label: 'Files', value: this.files() },
    { id: 'tools', label: 'Tool results', value: 18_000 },
  ]);
}
