import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcSegmented } from '@arc-ng/ui';

@Component({
  selector: 'app-segmented-with-content-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSegmented],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-56 justify-items-center gap-4">
      <arc-segmented [options]="periods" [(value)]="period" label="Billing period" />
      <p class="text-sm text-muted-foreground">
        <span class="text-figure font-semibold text-foreground tabular-nums">{{ period() === 'year' ? '$19' : '$24' }}</span>
        per seat a month
      </p>
    </div>
  `,
})
export class SegmentedWithContentExample {
  protected readonly periods = [
    { value: 'month', label: 'Monthly' },
    { value: 'year', label: 'Yearly' },
  ];
  protected readonly period = signal<string | undefined>('year');
}
