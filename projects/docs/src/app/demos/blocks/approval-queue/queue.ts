import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoApprovalQueue, type ApprovalRequest } from '../../demo-approval-queue';

@Component({
  selector: 'app-approval-queue-queue-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoApprovalQueue],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-approval-queue [requests]="requests()" [resolved]="answered()" (approve)="remove($event)" (deny)="remove($event)" />
  `,
})
export class ApprovalQueueQueueExample {
  protected readonly requests = signal<readonly ApprovalRequest[]>([
    {
      id: 'deploy', title: 'Deploy to production', agent: 'Deploy agent', risk: 'high', time: '2 min ago',
      command: 'npm run deploy -- --prod', reason: 'All 214 checks passed.',
      details: [{ label: 'Project', value: 'northwind-web' }, { label: 'Commit', value: 'Ship pricing page' }],
    },
    { id: 'email', title: 'Email Dana about her refund', agent: 'Support agent', risk: 'medium', time: '8 min ago' },
    { id: 'close', title: 'Close 6 duplicate tickets', agent: 'Triage agent', risk: 'low', time: '20 min ago' },
  ]);

  protected readonly answered = signal(0);

  protected remove(request: ApprovalRequest): void {
    this.answered.update((count) => count + 1);
    this.requests.update((all) => all.filter((other) => other.id !== request.id));
  }
}
