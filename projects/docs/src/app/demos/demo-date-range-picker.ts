import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmSkeletonImports } from '@arc-ng/ui';

interface DemoQuickRange {
  readonly id: string;
  readonly label: string;
  readonly startDay: number;
  readonly endDay: number;
}

const DEMO_QUICK_RANGES: readonly DemoQuickRange[] = [
  { id: '7d', label: 'Last 7 days', startDay: 15, endDay: 21 },
  { id: '14d', label: 'Last 14 days', startDay: 8, endDay: 21 },
  { id: 'month', label: 'Full month', startDay: 1, endDay: 31 },
];

// December 2026 starts on Tuesday (offset = 2 leading blanks for Sun..Sat grid)
const LEADING_BLANKS = [0, 1] as const;
const MONTH_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

/**
 * Independently authored demo-only interactive preview for the `date-range-picker` docs page.
 * Isolated from the private Pro `ArcDateRangePicker` implementation.
 */
@Component({
  selector: 'app-demo-date-range-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmSkeletonImports],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard class="max-w-xl">
      <div hlmCardHeader class="gap-2 sm:flex sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 hlmCardTitle>Reporting window</h2>
          <p hlmCardDescription>
            Choose a quick window or select start and end dates in December 2026.
          </p>
        </div>
      </div>

      <div hlmCardContent class="flex flex-col gap-4">
        @if (loading()) {
          <div class="grid gap-3" aria-busy="true" aria-label="Loading calendar preview">
            <div class="flex gap-2">
              <hlm-skeleton class="h-7 w-24 rounded-md" />
              <hlm-skeleton class="h-7 w-24 rounded-md" />
              <hlm-skeleton class="h-7 w-24 rounded-md" />
            </div>
            <hlm-skeleton class="h-52 w-full" />
          </div>
        } @else {
          <!-- Presets -->
          <div class="flex flex-wrap gap-1.5" role="group" aria-label="Quick date windows">
            @for (preset of quickRanges; track preset.id) {
              <button
                hlmBtn
                type="button"
                size="xs"
                [variant]="isPresetActive(preset) ? 'secondary' : 'outline'"
                (click)="selectQuickRange(preset)"
              >
                {{ preset.label }}
              </button>
            }
          </div>

          <!-- Month Grid -->
          <div class="rounded-md border p-3">
            <div class="mb-3 flex items-center justify-between">
              <span class="text-sm font-semibold text-foreground">December 2026</span>
              <span class="text-sm text-muted-foreground">{{ summaryLabel() }}</span>
            </div>

            <div class="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
              @for (wd of weekdays; track wd) {
                <span class="py-1 font-medium">{{ wd }}</span>
              }
              @for (blank of leadingBlanks; track blank) {
                <span aria-hidden="true"></span>
              }
              @for (day of days; track day) {
                <button
                  type="button"
                  (click)="pickDay(day)"
                  [attr.aria-pressed]="isBoundary(day)"
                  [attr.aria-label]="'December ' + day + ', 2026'"
                  class="grid h-8 place-items-center rounded-md text-sm tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  [class.bg-primary]="isBoundary(day)"
                  [class.text-primary-foreground]="isBoundary(day)"
                  [class.bg-accent]="!isBoundary(day) && isBetween(day)"
                  [class.text-accent-foreground]="!isBoundary(day) && isBetween(day)"
                  [class.hover:bg-muted]="!isBoundary(day) && !isBetween(day)"
                >
                  {{ day }}
                </button>
              }
            </div>
          </div>

          <!-- Footer -->
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="text-sm text-muted-foreground" aria-live="polite">
              {{ appliedBanner() || 'Click any two days to adjust the window.' }}
            </p>
            <div class="flex items-center gap-2">
              <button hlmBtn type="button" variant="ghost" size="xs" (click)="clearSelection()">
                Clear
              </button>
              <button
                hlmBtn
                type="button"
                size="xs"
                [disabled]="startDay() === null"
                (click)="confirmSelection()"
              >
                Apply dates
              </button>
            </div>
          </div>
        }
      </div>
    </section>
    <!-- Only for this demo, so outside the card. -->
    <div class="mt-3 flex flex-wrap gap-2" data-demo-only>
      <button hlmBtn type="button" variant="outline" size="sm" (click)="loading.set(!loading())">
        {{ loading() ? 'Show calendar' : 'Show loading state' }}
      </button>
    </div>
  `,
})
export class DemoDateRangePicker {
  protected readonly quickRanges = DEMO_QUICK_RANGES;
  protected readonly weekdays = WEEKDAYS;
  protected readonly leadingBlanks = LEADING_BLANKS;
  protected readonly days = MONTH_DAYS;

  protected readonly startDay = signal<number | null>(15);
  protected readonly endDay = signal<number | null>(21);
  protected readonly loading = signal(false);
  protected readonly appliedBanner = signal('');

  protected readonly summaryLabel = computed(() => {
    const s = this.startDay();
    const e = this.endDay();
    if (s === null) return 'No dates selected';
    if (e === null || e === s) return `Dec ${s} (1 day)`;
    return `Dec ${s} – Dec ${e} (${e - s + 1} days)`;
  });

  protected selectQuickRange(preset: DemoQuickRange): void {
    this.startDay.set(preset.startDay);
    this.endDay.set(preset.endDay);
    this.appliedBanner.set('');
  }

  protected isPresetActive(preset: DemoQuickRange): boolean {
    return this.startDay() === preset.startDay && this.endDay() === preset.endDay;
  }

  protected pickDay(day: number): void {
    const s = this.startDay();
    const e = this.endDay();
    this.appliedBanner.set('');
    if (s === null || (s !== null && e !== null)) {
      this.startDay.set(day);
      this.endDay.set(null);
      return;
    }
    if (day < s) {
      this.startDay.set(day);
      this.endDay.set(s);
    } else {
      this.endDay.set(day);
    }
  }

  protected isBoundary(day: number): boolean {
    return this.startDay() === day || this.endDay() === day;
  }

  protected isBetween(day: number): boolean {
    const s = this.startDay();
    const e = this.endDay();
    return s !== null && e !== null && day > s && day < e;
  }

  protected clearSelection(): void {
    this.startDay.set(null);
    this.endDay.set(null);
    this.appliedBanner.set('Selection cleared.');
  }

  protected confirmSelection(): void {
    this.appliedBanner.set(`Applied: ${this.summaryLabel()}`);
  }
}
