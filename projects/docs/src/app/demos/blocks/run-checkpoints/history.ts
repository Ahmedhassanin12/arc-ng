import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoRunCheckpoints, type Checkpoint } from '../../demo-run-checkpoints';

@Component({
  selector: 'app-run-checkpoints-history-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoRunCheckpoints],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-run-checkpoints title="Add payment webhooks" description="Run 812, second try" summary="5 minutes 31 seconds, $1.13" [checkpoints]="points()" (restore)="back($event)" />
  `,
})
export class RunCheckpointsHistoryExample {
  protected readonly points = signal<readonly Checkpoint[]>([
    { id: 'read', label: 'Read the payments module', result: '6 files', duration: '0:42' },
    { id: 'table', label: 'Add the events table', result: '+48 lines', duration: '1:18' },
    { id: 'one', label: 'Handle refunds in one route', abandoned: 'tests failed' },
    { id: 'split', label: 'Split refunds and disputes', result: '+112 lines', duration: '2:31' },
    { id: 'test', label: 'Run the tests', result: '48 passed', duration: '1:00' },
  ]);

  protected back(point: Checkpoint): void {
    this.points.update((all) => all.slice(0, all.indexOf(point) + 1));
  }
}
