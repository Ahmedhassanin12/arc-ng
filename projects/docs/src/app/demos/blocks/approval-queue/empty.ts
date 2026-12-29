import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoApprovalQueue, type ApprovalRequest } from '../../demo-approval-queue';

@Component({
  selector: 'app-approval-queue-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoApprovalQueue],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-approval-queue [requests]="requests()" />
  `,
})
export class ApprovalQueueEmptyExample {
  protected readonly requests = signal<readonly ApprovalRequest[]>([]);
}
