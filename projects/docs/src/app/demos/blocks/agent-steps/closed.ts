import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoAgentSteps, type AgentStep } from '../../demo-agent-steps';

@Component({
  selector: 'app-agent-steps-closed-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAgentSteps],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <app-demo-agent-steps [steps]="steps" />
  `,
})
export class AgentStepsClosedExample {
  protected readonly steps: readonly AgentStep[] = [
    { id: '1', title: 'Find unpaid invoices', status: 'done', durationMs: 800 },
    { id: '2', title: 'Write the reminder', status: 'done', durationMs: 3100 },
  ];
}
