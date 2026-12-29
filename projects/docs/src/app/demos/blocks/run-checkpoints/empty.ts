import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoRunCheckpoints, type Checkpoint } from '../../demo-run-checkpoints';

@Component({
  selector: 'app-run-checkpoints-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoRunCheckpoints],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-run-checkpoints [checkpoints]="points()" />
  `,
})
export class RunCheckpointsEmptyExample {
  protected readonly points = signal<readonly Checkpoint[]>([]);
}
