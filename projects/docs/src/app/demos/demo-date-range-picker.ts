import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { HlmButtonImports, HlmCalendarImports, HlmCardImports, HlmSkeletonImports } from '@arc-ng/ui';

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
  imports: [HlmButtonImports, HlmCalendarImports, HlmCardImports, HlmSkeletonImports],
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
          <!-- Always as high as six weeks, so the card keeps its height from month to month. -->
          <div class="flex justify-center rounded-lg border border-border p-3">
            <hlm-calendar-range
              class="min-h-[calc(7*var(--cell-size)+--spacing(20))] bg-transparent p-0 [--cell-size:--spacing(9)] pointer-coarse:[--cell-size:--spacing(10)]"
              [min]="minDate()"
              [max]="maxDate()"
              [defaultFocusedDate]="range().start ?? today"
              [startDate]="range().start ?? undefined"
              [endDate]="range().end ?? undefined"
              (startDateChange)="set({ start: $event ?? null, end: range().end })"
              (endDateChange)="set({ start: range().start, end: $event ?? null })"
            />
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="text-sm text-muted-foreground" aria-live="polite">{{ applied() ? 'Applied: ' : '' }}{{ summary() }}</p>
            <div class="flex gap-2">
              <button hlmBtn type="button" variant="ghost" size="sm" (click)="set({ start: null, end: null })">Clear</button>
              <button hlmBtn type="button" size="sm" [disabled]="!range().end" (click)="confirm()">Apply dates</button>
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
  protected readonly today = DEMO_TODAY;

  protected readonly summary = computed(() => {
    const { start, end } = this.range();
    if (!start) return 'No dates selected';
    if (!end) return `${short(start)}, select an end date`;
    if (+end === +start) return `${short(start)} (1 day)`;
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

  protected confirm(): void {
    this.applied.set(true);
    this.rangeApply.emit(this.range());
  }
}
