import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcSegmented } from '@arc-ng/ui';

@Component({
  selector: 'app-segmented-no-selection-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSegmented],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-segmented [options]="answers" [(value)]="answer" label="Did this help?" />
  `,
})
export class SegmentedNoSelectionExample {
  protected readonly answers = [
    { value: 'yes', label: 'Yes' },
    { value: 'partly', label: 'Partly' },
    { value: 'no', label: 'No' },
  ];
  protected readonly answer = signal<string | undefined>(undefined);
}
