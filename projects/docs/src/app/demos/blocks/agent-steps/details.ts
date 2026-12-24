import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoAgentSteps, type AgentStep } from '../../demo-agent-steps';

@Component({
  selector: 'app-agent-steps-details-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAgentSteps],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <app-demo-agent-steps [steps]="steps" [expanded]="true" />
  `,
})
export class AgentStepsDetailsExample {
  protected readonly steps: readonly AgentStep[] = [
    {
      id: '1',
      title: 'Find unpaid invoices',
      status: 'done',
      summary: '2 invoices',
      durationMs: 800,
      tool: 'invoices.search',
      input: '{ "status": "unpaid" }',
      output: '["INV-2041", "INV-2038"]',
    },
  ];
}
