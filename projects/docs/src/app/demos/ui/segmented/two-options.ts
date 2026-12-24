import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcSegmented } from '@arc-ng/ui';

@Component({
  selector: 'app-segmented-two-options-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSegmented],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-segmented [options]="units" [(value)]="unit" label="Temperature unit" />
  `,
})
export class SegmentedTwoOptionsExample {
  protected readonly units = [
    { value: 'c', label: 'Celsius' },
    { value: 'f', label: 'Fahrenheit' },
  ];
  protected readonly unit = signal<string | undefined>('c');
}
