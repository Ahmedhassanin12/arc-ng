import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoDateRangePicker } from '../../demo-date-range-picker';

@Component({
  selector: 'app-date-range-picker-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoDateRangePicker],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-date-range-picker title="Reporting window" [loading]="true" />
  `,
})
export class DateRangePickerLoadingExample {}
