import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcSegmented } from '@arc-ng/ui';

@Component({
  selector: 'app-segmented-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSegmented],
  host: { class: 'flex w-full justify-center' },
  template: `<arc-segmented [options]="views" value="board" label="View" disabled />`,
})
export class SegmentedDisabledExample {
  protected readonly views = [
    { value: 'list', label: 'List' },
    { value: 'board', label: 'Board' },
  ];
}
