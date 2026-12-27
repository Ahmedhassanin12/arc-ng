import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, model, output, signal } from '@angular/core';
import { HlmButtonImports, HlmCardImports, HlmSkeletonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight } from '@ng-icons/lucide';

export interface DateRangeValue {
  readonly start: Date | null;
  readonly end: Date | null;
}
export interface DateRangePreset {
  readonly id: string;
  readonly label: string;
  readonly resolve: (today: Date) => DateRangeValue;
}

/** The demo always pretends it is this day, so the server and the browser draw the same month. */
const DEMO_TODAY = new Date(2026, 11, 21);
const shift = (from: Date, days: number) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
const DEMO_PRESETS: readonly DateRangePreset[] = [
  { id: '7', label: 'Last 7 days', resolve: (today) => ({ start: shift(today, -6), end: today }) },
  { id: '14', label: 'Last 14 days', resolve: (today) => ({ start: shift(today, -13), end: today }) },
  {
    id: 'month',
    label: 'Full month',
    resolve: (today) => ({ start: new Date(today.getFullYear(), today.getMonth(), 1), end: new Date(today.getFullYear(), today.getMonth() + 1, 0) }),
  },
];
const short = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/**
 * Independently authored demo-only preview for the `date-range-picker` docs page and templates.
 * Isolated from the private Pro `ArcDateRangePicker` implementation.
 */
@Component({
  selector: 'app-demo-date-range-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCardImports, HlmSkeletonImports, NgIcon],
  providers: [provideIcons({ lucideChevronLeft, lucideChevronRight })],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard>
      <div hlmCardHeader>
        <h2 hlmCardTitle class="text-sm font-semibold">{{ title() }}</h2>
        @if (description()) {
          <p hlmCardDescription>{{ description() }}</p>
        }
      </div>
      <div hlmCardContent class="flex flex-col gap-4">
        @if (loading()) {
          <div class="grid gap-4" role="status" aria-busy="true" aria-label="Loading the calendar">
            <div class="flex gap-1.5">
              <hlm-skeleton class="h-7 w-24" />
              <hlm-skeleton class="h-7 w-24" />
              <hlm-skeleton class="h-7 w-24" />
            </div>
            <hlm-skeleton class="h-80 w-full" />
          </div>
        } @else {
          @if (presets().length) {
            <div class="flex flex-wrap gap-1.5" role="group" aria-label="Quick choices">
              @for (preset of presets(); track preset.id) {
                <button hlmBtn type="button" size="xs" [variant]="matches(preset) ? 'secondary' : 'outline'" [attr.aria-pressed]="matches(preset)" (click)="choose(preset)">
                  {{ preset.label }}
                </button>
              }
            </div>
          }
          <div class="rounded-lg border border-border p-3">
            <div class="mb-3 flex items-center justify-between">
              <button hlmBtn type="button" variant="ghost" size="icon-sm" aria-label="Previous month" (click)="turn(-1)">
                <ng-icon name="lucideChevronLeft" class="rtl:rotate-180" aria-hidden="true" />
              </button>
              <h3 class="text-sm font-semibold" aria-live="polite">{{ heading() }}</h3>
              <button hlmBtn type="button" variant="ghost" size="icon-sm" aria-label="Next month" (click)="turn(1)">
                <ng-icon name="lucideChevronRight" class="rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
            <!-- Always six weeks, so the card keeps its height from month to month. -->
            <div class="grid h-66 auto-rows-9 grid-cols-7 gap-y-0.5 text-center text-sm">
              @for (day of ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']; track day) {
                <span class="py-2 text-xs text-muted-foreground">{{ day }}</span>
              }
              @for (cell of cells(); track cell.key) {
                @if (cell.date) {
                  <button
                    type="button"
                    class="cursor-pointer tabular-nums transition-colors duration-(--duration-fast) outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:text-muted-foreground disabled:opacity-50"
                    [class]="look(cell.date)"
                    [disabled]="outside(cell.date)"
                    [attr.aria-label]="cell.name"
                    [attr.aria-pressed]="isEdge(cell.date)"
                    (click)="press(cell.date)"
                  >
                    {{ cell.date.getDate() }}
                  </button>
                } @else {
                  <span aria-hidden="true"></span>
                }
              }
            </div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="text-sm text-muted-foreground" aria-live="polite">{{ applied() ? 'Applied: ' : '' }}{{ summary() }}</p>
            <div class="flex gap-2">
              <button hlmBtn type="button" variant="ghost" size="sm" (click)="set({ start: null, end: null })">Clear</button>
              <button hlmBtn type="button" size="sm" [disabled]="!range().start" (click)="confirm()">Apply dates</button>
            </div>
          </div>
        }
      </div>
    </section>
  `,
})
export class DemoDateRangePicker {
  /** Card heading. */
  readonly title = input('Reporting window');
  /** Supporting text under the heading. */
  readonly description = input<string>();
  /** Quick choices above the calendar. */
  readonly presets = input(DEMO_PRESETS);
  /** First day that can be chosen. */
  readonly minDate = input<Date>();
  /** Last day that can be chosen. */
  readonly maxDate = input<Date>();
  /** Placeholder instead of the calendar. */
  readonly loading = input(false);
  /** Chosen days. */
  readonly range = model<DateRangeValue>({ start: new Date(2026, 11, 15), end: DEMO_TODAY });

  /** Emits when Apply is pressed. */
  readonly rangeApply = output<DateRangeValue>();

  protected readonly applied = signal(false);
  private readonly month = linkedSignal(() => {
    const day = this.range().end ?? this.range().start ?? DEMO_TODAY;
    return new Date(day.getFullYear(), day.getMonth(), 1);
  });

  protected readonly heading = computed(() => this.month().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
  protected readonly cells = computed(() => {
    const first = this.month();
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    return Array.from({ length: first.getDay() + last }, (_, i) => {
      const date = i < first.getDay() ? null : shift(first, i - first.getDay());
      return { key: i, date, name: date?.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) };
    });
  });
  protected readonly summary = computed(() => {
    const { start, end } = this.range();
    if (!start) return 'No dates selected';
    if (!end || +end === +start) return `${short(start)} (1 day)`;
    return `${short(start)} – ${short(end)} (${Math.round((+end - +start) / 86_400_000) + 1} days)`;
  });

  protected set(range: DateRangeValue): void {
    this.applied.set(false);
    this.range.set(range);
  }

  protected choose(preset: DateRangePreset): void {
    this.set(preset.resolve(DEMO_TODAY));
  }

  protected matches(preset: DateRangePreset): boolean {
    const wanted = preset.resolve(DEMO_TODAY);
    return Number(wanted.start) === Number(this.range().start) && Number(wanted.end) === Number(this.range().end);
  }

  protected turn(by: number): void {
    this.month.update((month) => new Date(month.getFullYear(), month.getMonth() + by, 1));
  }

  protected press(day: Date): void {
    const { start, end } = this.range();
    const month = this.month();
    if (!start || end) this.set({ start: day, end: null });
    else this.set(day < start ? { start: day, end: start } : { start, end: day });
    this.month.set(month);
  }

  protected outside(day: Date): boolean {
    return (!!this.minDate() && day < this.minDate()!) || (!!this.maxDate() && day > this.maxDate()!);
  }

  protected isEdge(day: Date): boolean {
    return +day === Number(this.range().start) || +day === Number(this.range().end);
  }

  protected look(day: Date): string {
    const { start, end } = this.range();
    if (this.isEdge(day)) return 'rounded-md bg-primary text-primary-foreground';
    if (start && end && day > start && day < end) return 'bg-accent';
    return 'rounded-md enabled:hover:bg-hover enabled:active:bg-accent';
  }

  protected confirm(): void {
    this.applied.set(true);
    this.rangeApply.emit(this.range());
  }
}
