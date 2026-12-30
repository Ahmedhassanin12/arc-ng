import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight } from '@ng-icons/lucide';
import {
  BrnCalendarImports,
  BrnCalendarMulti,
  injectBrnCalendarI18n,
} from '@spartan-ng/brain/calendar';
import { injectDateAdapter } from '@spartan-ng/brain/date-time';
import { buttonVariants, HlmButtonImports } from '@arc-ng/ui/button';
import { HlmSelectImports } from '@arc-ng/ui/select';
import { classes, hlm } from '@arc-ng/ui/utils';
import { HlmCalendarDrill, dayInMonth, dayToFocus } from './hlm-calendar-drill';
import { HlmCalendarI18n, type HlmCalendarWords, hlmCalendarI18nProvider } from './hlm-calendar-i18n';
import { dayLabel, yearOptions } from './hlm-calendar-labels';

@Component({
  selector: 'hlm-calendar-multi',
  exportAs: 'hlmCalendarMulti',
  imports: [BrnCalendarImports, NgIcon, NgTemplateOutlet, HlmSelectImports, HlmButtonImports, HlmCalendarDrill],
  providers: [hlmCalendarI18nProvider],
  viewProviders: [provideIcons({ lucideChevronLeft, lucideChevronRight })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: BrnCalendarMulti,
      inputs: [
        'min',
        'max',
        'minSelection',
        'maxSelection',
        'disabled',
        'date',
        'dateDisabled',
        'weekStartsOn',
        'highlightDays',
        'defaultFocusedDate',
      ],
      outputs: ['dateChange'],
    },
  ],
  host: { 'data-slot': 'calendar', '[attr.lang]': 'locale() ?? null' },
  template: `
    <div class="relative inline-flex flex-col space-y-4">
      <!-- Header -->
      <div class="flex w-full items-center justify-between gap-1.5" [class.invisible]="_drill()">
        <ng-template #month>
          <hlm-select brnCalendarMonthSelect class="order-1">
            <hlm-select-trigger size="sm" [class]="_selectClass" [aria-label]="_monthName()">
              <hlm-select-value />
            </hlm-select-trigger>
            <hlm-select-content *hlmSelectPortal class="max-h-80">
              <hlm-select-group>
                @for (month of _i18n.config().months(); track month) {
                  <hlm-select-item [value]="month">{{ month }}</hlm-select-item>
                }
              </hlm-select-group>
            </hlm-select-content>
          </hlm-select>
        </ng-template>
        <ng-template #year>
          <hlm-select brnCalendarYearSelect class="order-3">
            <hlm-select-trigger size="sm" [class]="_selectClass" [aria-label]="_yearName()">
              <hlm-select-value />
            </hlm-select-trigger>
            <hlm-select-content *hlmSelectPortal class="max-h-80">
              <hlm-select-group>
                @for (year of _years(); track year) {
                  <hlm-select-item [value]="year">{{ year }}</hlm-select-item>
                }
              </hlm-select-group>
            </hlm-select-content>
          </hlm-select>
        </ng-template>
        @let heading = _heading();

        <button
          brnCalendarPreviousButton
          variant="ghost"
          hlmBtn
          class="order-first size-(--cell-size) p-0 select-none aria-disabled:opacity-50"
        >
          <ng-icon name="lucideChevronLeft" class="rtl:rotate-180" />
        </button>

        @switch (captionLayout()) {
          @case ('drilldown') {
            <div class="order-3 flex items-center gap-1">
              <button
                hlmBtn
                variant="ghost"
                size="sm"
                type="button"
                data-drill="month"
                [disabled]="_calendar.disabled()"
                [attr.aria-label]="_monthName() + ': ' + heading.month"
                (click)="_openDrill('month', 0, $event)"
              >
                {{ heading.month }}
              </button>
              <button
                hlmBtn
                variant="ghost"
                size="sm"
                type="button"
                data-drill="year"
                [disabled]="_calendar.disabled()"
                [attr.aria-label]="_yearName() + ': ' + heading.year"
                (click)="_openDrill('year', 0, $event)"
              >
                {{ heading.year }}
              </button>
            </div>
          }
          @case ('dropdown') {
            <ng-container [ngTemplateOutlet]="month" />
            <ng-container [ngTemplateOutlet]="year" />
          }
          @case ('dropdown-months') {
            <ng-container [ngTemplateOutlet]="month" />
            <div aria-hidden="true" class="order-4 text-sm font-medium">{{ heading.year }}</div>
          }
          @case ('dropdown-years') {
            <div aria-hidden="true" class="order-2 text-sm font-medium">{{ heading.month }}</div>
            <ng-container [ngTemplateOutlet]="year" />
          }
          @case ('label') {
            <div brnCalendarHeader class="order-5 text-sm font-medium">{{ heading.header }}</div>
          }
        }

        @if (captionLayout() !== 'label') {
          <!-- Names the grid, and says which month it shows after a change. -->
          <div brnCalendarHeader class="sr-only">{{ heading.header }}</div>
        }

        <button
          brnCalendarNextButton
          hlmBtn
          variant="ghost"
          class="order-last size-(--cell-size) p-0 select-none aria-disabled:opacity-50"
        >
          <ng-icon name="lucideChevronRight" class="rtl:rotate-180" />
        </button>
      </div>

      <table class="w-full border-collapse" brnCalendarGrid [attr.aria-label]="heading.header"
        [class.invisible]="_drill()"
        (keydown.shift.pageup)="_moveYear($event, -1)"
        (keydown.shift.pagedown)="_moveYear($event, 1)"
      >
        <thead>
          <tr class="flex">
            <th
              *brnCalendarWeekday="let weekday"
              scope="col"
              class="text-muted-foreground flex-1 rounded-(--cell-radius) text-xs font-normal select-none"
              [attr.aria-label]="_i18n.config().labelWeekday(weekday)"
            >
              {{ _i18n.config().formatWeekdayName(weekday) }}
            </th>
          </tr>
        </thead>

        <tbody role="rowgroup">
          <tr *brnCalendarWeek="let week" class="mt-2 flex w-full">
            @for (date of week; track _dateAdapter.getTime(date)) {
              <td
                brnCalendarCell
                class="group/day relative aspect-square h-full w-full rounded-(--cell-radius) p-0 text-center select-none [&:first-child[data-selected=true]_button]:rounded-s-(--cell-radius) [&:last-child[data-selected=true]_button]:rounded-e-(--cell-radius)"
              >
                <button
                  brnCalendarCellButton
                  [date]="date"
                  [class]="_btnClass"
                  [attr.aria-label]="_dayLabel(date)"
                  [attr.aria-current]="_dateAdapter.isSameDay(date, _dateAdapter.now()) ? 'date' : null"
                >
                  {{ _dateAdapter.getDate(date) }}
                </button>
              </td>
            }
          </tr>
        </tbody>
      </table>

      @if (_drill(); as drill) {
        <hlm-calendar-drill
          [view]="drill.view"
          [month]="_calendar.focusedDate()"
          [min]="_calendar.min()"
          [max]="_calendar.max()"
          (picked)="_pickMonth($event, 0)"
          (cancelled)="_closeDrill()"
        />
      }
    </div>
  `,
})
export class HlmCalendarMulti<T> {
  /** The header: month and year buttons that open grids (`drilldown`), menus, or only text. */
  public readonly captionLayout = input<
    'drilldown' | 'dropdown' | 'label' | 'dropdown-months' | 'dropdown-years'
  >('drilldown');

  /** Language of the calendar, such as `de` or `ar-EG`. Without it, the words of the app are used. */
  public readonly locale = input<string>();

  /** Accessible name of the month button or menu. Without it, `Month` in the calendar's language. */
  public readonly monthLabel = input<string>();

  /** Accessible name of the year button or menu. Without it, `Year` in the calendar's language. */
  public readonly yearLabel = input<string>();

  /** Accessible name of the previous month button. Without it, the calendar's own words. */
  public readonly previousLabel = input<string>();

  /** Accessible name of the next month button. Without it, the calendar's own words. */
  public readonly nextLabel = input<string>();

  /** Access the calendar i18n */
  protected readonly _i18n = injectBrnCalendarI18n();

  protected readonly _monthName = computed(
    () => this.monthLabel() ?? (this._i18n.config() as HlmCalendarWords).labelMonth ?? 'Month',
  );

  protected readonly _yearName = computed(
    () => this.yearLabel() ?? (this._i18n.config() as HlmCalendarWords).labelYear ?? 'Year',
  );

  /** Access the date time adapter */
  protected readonly _dateAdapter = injectDateAdapter<T>();

  /** Access the calendar directive */
  protected readonly _calendar = inject<BrnCalendarMulti<T>>(BrnCalendarMulti);

  /** Get the heading for the current month and year */
  protected readonly _heading = computed(() => {
    const config = this._i18n.config();
    const date = this._calendar.focusedDate();

    return {
      header: config.formatHeader(
        this._dateAdapter.getMonth(date),
        this._dateAdapter.getYear(date),
      ),
      month: config.formatMonth(this._dateAdapter.getMonth(date)),
      year: config.formatYear(this._dateAdapter.getYear(date)),
    };
  });

  /** Whether the years or the months are open, over the days. */
  protected readonly _drill = signal<{ view: 'month' | 'year' } | null>(null);

  private _drillButton: HTMLElement | null = null;

  protected _openDrill(view: 'month' | 'year', index: number, event: Event) {
    this._drillButton = event.currentTarget as HTMLElement;
    this._drill.set({ view });
  }

  protected _closeDrill() {
    this._drill.set(null);
    this._changes.detectChanges();
    this._drillButton?.focus();
  }

  protected _pickMonth(month: T, index: number) {
    const day = this._dateAdapter.getDate(this._calendar.focusedDate());
    const target = dayToFocus(this._dateAdapter, this._calendar, month, day);
    if (target === undefined) {
      this._calendar.focusedDate.set(dayInMonth(this._dateAdapter, month, day));
      this._closeDrill();
      return;
    }
    this._drill.set(null);
    this._changes.detectChanges();
    this._calendar.setFocusedDate(target);
  }

  /** Shift with Page Up or Page Down moves by a year. */
  protected _moveYear(event: Event, years: number) {
    event.preventDefault();
    const focused = this._calendar.focusedDate();
    const month = this._dateAdapter.add(this._dateAdapter.startOfMonth(focused), { years });
    const target = dayToFocus(this._dateAdapter, this._calendar, month, this._dateAdapter.getDate(focused));
    if (target !== undefined) this._calendar.setFocusedDate(target);
  }

  protected readonly _years = computed(() =>
    yearOptions(this._dateAdapter, this._i18n.config(), this._calendar.min(), this._calendar.max()),
  );

  protected _dayLabel(date: T): string {
    return dayLabel(this._dateAdapter, this._i18n.config(), date);
  }

  private readonly _changes = inject(ChangeDetectorRef);

  protected readonly _btnClass = hlm(
    buttonVariants({ variant: 'ghost', size: 'icon' }),
    'data-[today=true]:bg-muted group-data-[focused=true]/day:border-transparent focus-visible:border-transparent group-data-[focused=true]/day:ring-ring data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-end=true]:hover:bg-primary data-[range-end=true]:hover:text-primary-foreground data-[range-middle=true]:bg-accent data-[range-middle=true]:text-foreground data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[range-start=true]:hover:bg-primary data-[range-start=true]:hover:text-primary-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground data-[selected-single=true]:hover:bg-primary data-[selected-single=true]:hover:text-primary-foreground relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 border-0 leading-none font-normal group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-2 data-[range-end=true]:rounded-(--cell-radius) data-[range-end=true]:rounded-e-(--cell-radius) data-[range-middle=true]:rounded-none data-[range-start=true]:rounded-(--cell-radius) data-[range-start=true]:rounded-s-(--cell-radius) [&>span]:text-xs [&>span]:opacity-70',
    'data-[outside=true]:text-muted-foreground',
    "data-[highlighted]:before:content-['']",
    'data-[highlighted]:before:absolute',
    'data-[highlighted]:before:bottom-1',
    'data-[highlighted]:before:start-1/2',
    'data-[highlighted]:before:h-1',
    'data-[highlighted]:before:w-1',
    'data-[highlighted]:before:-translate-x-1/2 rtl:data-[highlighted]:before:translate-x-1/2',
    'data-[highlighted]:before:rounded-full',
    'data-[highlighted]:before:bg-primary',
    // The day itself has the primary colour when it is chosen.
    'data-[highlighted]:data-[selected-single=true]:before:bg-primary-foreground data-[highlighted]:data-[range-start=true]:before:bg-primary-foreground data-[highlighted]:data-[range-end=true]:before:bg-primary-foreground',
  );

  protected readonly _selectClass = 'gap-0 px-1.5 py-2 [&>ng-icon]:ms-1';

  constructor() {
    const i18n = this._i18n as unknown as HlmCalendarI18n;
    effect(() => i18n.locale.set(this.locale()));
    effect(() => i18n.arrows.set({ previous: this.previousLabel(), next: this.nextLabel() }));

    classes(
      () =>
        'p-3 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(8)] pointer-coarse:[--cell-size:min(--spacing(11),calc((100vw-2.5rem)/7))] group/calendar bg-background block in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent',
    );
  }
}
