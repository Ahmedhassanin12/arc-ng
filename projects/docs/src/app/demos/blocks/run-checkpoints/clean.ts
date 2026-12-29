import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoRunCheckpoints, type Checkpoint } from '../../demo-run-checkpoints';

@Component({
  selector: 'app-run-checkpoints-clean-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoRunCheckpoints],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-run-checkpoints title="Tidy the settings page" [checkpoints]="points()" summary="2 minutes, $0.20" />
  `,
})
export class RunCheckpointsCleanExample {
  protected readonly points = signal<readonly Checkpoint[]>([
    { id: 'plan', label: 'Plan the change', duration: '0:10' },
    { id: 'edit', label: 'Edit 2 files', result: '+31 lines', duration: '1:05' },
    { id: 'check', label: 'Run the checks', result: '12 passed', duration: '0:45' },
  ]);
}
