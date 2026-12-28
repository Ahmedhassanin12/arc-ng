import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoAgentSteps, type AgentStep } from '../../demo-agent-steps';

@Component({
  selector: 'app-agent-steps-approval-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAgentSteps],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <app-demo-agent-steps [steps]="steps()" [expanded]="true" (approve)="finish('done', '11 emails sent')" (reject)="finish('skipped', 'not allowed')" />
  `,
})
export class AgentStepsApprovalExample {
  protected readonly steps = signal<readonly AgentStep[]>([
    { id: '1', title: 'Write the reminder', status: 'done', durationMs: 3100 },
    {
      id: '2',
      title: 'Send 11 reminder emails',
      status: 'approval',
      tool: 'email.send',
      input: '{ "to": 11, "subject": "Your invoice is still open" }',
    },
  ]);

  protected finish(status: 'done' | 'skipped', summary: string): void {
    this.steps.update(([first, last]) => [first, { ...last, status, summary, durationMs: 900 }]);
  }
}
