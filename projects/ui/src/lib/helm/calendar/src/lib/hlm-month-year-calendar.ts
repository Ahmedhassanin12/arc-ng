import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight } from '@ng-icons/lucide';
import {
  BrnCalendarImports,
  BrnMonthYearCalendar,
  injectBrnCalendarI18n,
} from '@spartan-ng/brain/calendar';
import { injectDateAdapter } from '@spartan-ng/brain/date-time';
import { buttonVariants, HlmButtonImports } from '@arc-ng/ui/button';
import { classes, hlm } from '@arc-ng/ui/utils';
import { HlmCalendarI18n, hlmCalendarI18nProvider } from './hlm-calendar-i18n';

@Component({
  selector: 'hlm-month-year-calendar',
  exportAs: 'hlmMonthYearCalendar',
  imports: [BrnCalendarImports, NgIcon, HlmButtonImports],
  providers: [hlmCalendarI18nProvider],
  viewProviders: [provideIcons({ lucideChevronLeft, lucideChevronRight })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: BrnMonthYearCalendar,
      inputs: ['min', 'max', 'disabled', 'date', 'defaultFocusedDate', 'view'],
      outputs: ['dateChange'],
    },
  ],
  host: { 'data-slot': 'month-year-calendar' },
  template: `
    <div class="flex h-full flex-col gap-4">
      <!-- Header -->
      <div class="flex w-full items-center justify-between gap-1.5">
        <button
          brnMonthYearCalendarPreviousButton
          hlmBtn
          variant="ghost"
          class="order-first size-(--cell-size) p-0 select-none aria-disabled:opacity-50"
        >
          <ng-icon name="lucideChevronLeft" class="rtl:rotate-180" />
        </button>

        <button
          hlmBtn
          variant="ghost"
          class="h-(--cell-size) py-0 select-none aria-disabled:opacity-50"
          brnMonthYearCalendarHeader
        >
          {{ _heading() }}
        </button>

        <button
          brnMonthYearCalendarNextButton
          hlmBtn
          variant="ghost"
          class="order-last size-(--cell-size) p-0 select-none aria-disabled:opacity-50"
        >
          <ng-icon name="lucideChevronRight" class="rtl:rotate-180" />
        </button>
      </div>

      <!-- Grid -->
      @switch (_picker.view()) {
        @case ('year') {
          <div brnMonthYearCalendarGrid class="grid flex-1 grid-cols-4 content-around gap-2">
            @for (year of _picker.years(); track _dateAdapter.getYear(year)) {
              <button brnMonthYearCalendarYearButton [date]="year" [class]="_btnClass">
                {{ _i18n.config().formatYear(_dateAdapter.getYear(year)) }}
              </button>
            }
          </div>
        }
        @case ('month') {
          <div brnMonthYearCalendarGrid class="grid flex-1 grid-cols-4 content-around gap-2">
            @for (month of _picker.months(); track _dateAdapter.getMonth(month)) {
              <button brnMonthYearCalendarMonthButton [date]="month" [class]="_btnClass">
                {{ _i18n.config().months()[_dateAdapter.getMonth(month)] }}
              </button>
            }
          </div>
        }
      }
    </div>
  `,
})
export class HlmMonthYearCalendar<T> {
  /** Access the calendar i18n */
  protected readonly _i18n = injectBrnCalendarI18n();

  /** Access the date adapter */
  protected readonly _dateAdapter = injectDateAdapter<T>();

  /** Access the picker directive */
  protected readonly _picker = inject(BrnMonthYearCalendar<T>);

  /** Language of the calendar, such as `de` or `ar-EG`. Without it, the words of the app are used. */
  public readonly locale = input<string>();

  /** The heading for the current view. */
  protected readonly _heading = computed(() => {
    const config = this._i18n.config();

    if (this._picker.view() === 'month') {
      return config.formatYear(this._dateAdapter.getYear(this._picker.focusedDate()));
    }

    const { start, end } = this._picker.yearRange();
    return `${config.formatYear(start)} – ${config.formatYear(end)}`;
  });

  protected readonly _btnClass = hlm(
    buttonVariants({ variant: 'ghost' }),
    'data-[today=true]:bg-muted',
    'data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground data-[selected=true]:hover:bg-primary data-[selected=true]:hover:text-primary-foreground',
    'focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring',
    'aria-disabled:pointer-events-none aria-disabled:opacity-50',
    'h-(--cell-size)',
  );

  constructor() {
    // Inside another calendar, its words are already in place.
    const i18n = this._i18n as unknown as HlmCalendarI18n;
    effect(() => this.locale() && i18n.locale.set(this.locale()));

    classes(
      () =>
        'p-3 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(8)] pointer-coarse:[--cell-size:min(--spacing(11),calc((100vw-2.5rem)/7))] group/calendar bg-background block in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent',
    );
  }
}
