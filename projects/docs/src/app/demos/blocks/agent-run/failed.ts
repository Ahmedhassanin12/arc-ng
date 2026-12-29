import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoAgentRun, type RunStep } from '../../demo-agent-run';

@Component({
  selector: 'app-agent-run-failed-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAgentRun],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-agent-run title="Add refund webhooks" agent="Billing agent" elapsed="1:05" [steps]="steps()" (retry)="move($event, 'running')" />
  `,
})
export class AgentRunFailedExample {
  protected readonly steps = signal<readonly RunStep[]>([
    { id: 'find', label: 'Find the webhook handlers', status: 'done', tool: 'Search', duration: '1.8s' },
    { id: 'write', label: 'Write the refund handler', status: 'done', tool: 'Edit', duration: '2.6s' },
    { id: 'test', label: 'Run the billing tests', status: 'failed', tool: 'Test', detail: '46 passed, 2 failed' },
    { id: 'ship', label: 'Open a pull request', status: 'pending', tool: 'Ship' },
  ]);

  protected move(step: RunStep, status: RunStep['status']): void {
    this.steps.update((all) => all.map((row) => (row.id === step.id ? { ...row, status } : row)));
  }
}
