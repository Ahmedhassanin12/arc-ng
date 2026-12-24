import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoAgentSteps, type AgentStep } from '../../demo-agent-steps';

@Component({
  selector: 'app-agent-steps-running-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAgentSteps],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <app-demo-agent-steps [steps]="steps" [expanded]="true" />
  `,
})
export class AgentStepsRunningExample {
  protected readonly steps: readonly AgentStep[] = [
    { id: '1', title: 'Find unpaid invoices', status: 'done', summary: '12 invoices', durationMs: 800 },
    { id: '2', title: 'Look up billing contacts', status: 'running' },
    { id: '3', title: 'Write the reminder', status: 'waiting' },
  ];
}
