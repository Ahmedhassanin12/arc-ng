import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoDateRangePicker, type DateRangeValue } from '../../demo-date-range-picker';

@Component({
  selector: 'app-date-range-picker-apply-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoDateRangePicker],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-date-range-picker title="Reporting window" [(range)]="range" (rangeApply)="load($event)" />
    <p class="mt-3 text-sm text-muted-foreground" role="status">{{ note() }}</p>
  `,
})
export class DateRangePickerApplyExample {
  protected readonly range = signal<DateRangeValue>({ start: new Date(2026, 11, 15), end: new Date(2026, 11, 21) });
  protected readonly note = signal('Nothing loaded yet.');

  protected load({ start, end }: DateRangeValue): void {
    this.note.set(`Loading ${start?.toLocaleDateString('en-GB')} to ${(end ?? start)?.toLocaleDateString('en-GB')}.`);
  }
}
