import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoAgentRun, type RunStep } from '../../demo-agent-run';

@Component({
  selector: 'app-agent-run-approval-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAgentRun],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-agent-run title="Add refund webhooks" agent="Billing agent" elapsed="0:42" [steps]="steps()" (approve)="move($event, 'done')" (reject)="move($event, 'failed')" (retry)="move($event, 'waiting')" />
  `,
})
export class AgentRunApprovalExample {
  protected readonly steps = signal<readonly RunStep[]>([
    { id: 'find', label: 'Find the webhook handlers', status: 'done', tool: 'Search', duration: '1.8s' },
    { id: 'write', label: 'Write the refund handler', status: 'done', tool: 'Edit', duration: '2.6s' },
    { id: 'test', label: 'Run the billing tests', status: 'waiting', tool: 'Test', detail: 'npm test billing' },
    { id: 'ship', label: 'Open a pull request', status: 'pending', tool: 'Ship' },
  ]);

  protected move(step: RunStep, status: RunStep['status']): void {
    this.steps.update((all) => all.map((row) => (row.id === step.id ? { ...row, status } : row)));
  }
}
