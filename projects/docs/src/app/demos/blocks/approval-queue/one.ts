import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoApprovalQueue, type ApprovalRequest } from '../../demo-approval-queue';

@Component({
  selector: 'app-approval-queue-one-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoApprovalQueue],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-approval-queue [requests]="requests()" [resolved]="answered()" (approve)="answer()" (deny)="answer()" />
  `,
})
export class ApprovalQueueOneExample {
  protected readonly requests = signal<readonly ApprovalRequest[]>([
    { id: 'post', title: 'Post the release notes', agent: 'Docs agent', risk: 'low', reason: 'The release is tagged.' },
  ]);
  protected readonly answered = signal(0);

  protected answer(): void {
    this.answered.set(1);
    this.requests.set([]);
  }
}
