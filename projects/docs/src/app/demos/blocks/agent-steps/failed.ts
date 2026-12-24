import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoAgentSteps, type AgentStep } from '../../demo-agent-steps';

@Component({
  selector: 'app-agent-steps-failed-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAgentSteps],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <app-demo-agent-steps [steps]="steps" [expanded]="true" />
  `,
})
export class AgentStepsFailedExample {
  protected readonly steps: readonly AgentStep[] = [
    { id: '1', title: 'Find unpaid invoices', status: 'done', durationMs: 800 },
    { id: '2', title: 'Look up billing contacts', status: 'failed', summary: 'the contact service did not answer', durationMs: 10000 },
    { id: '3', title: 'Write the reminder', status: 'skipped' },
  ];
}
