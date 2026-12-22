import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcSegmented } from '@arc-ng/ui';

@Component({
  selector: 'app-segmented-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSegmented],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-segmented [options]="views" [(value)]="view" label="View" />
  `,
})
export class SegmentedDefaultExample {
  protected readonly views = [
    { value: 'list', label: 'List' },
    { value: 'board', label: 'Board' },
    { value: 'calendar', label: 'Calendar' },
  ];
  protected readonly view = signal<string | undefined>('list');
}
