import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoAgentRun, type RunStep } from '../../demo-agent-run';

@Component({
  selector: 'app-agent-run-compact-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAgentRun],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-agent-run [compact]="true" elapsed="0:06" [steps]="steps()" />
  `,
})
export class AgentRunCompactExample {
  protected readonly steps = signal<readonly RunStep[]>([{ id: 'read', label: 'Reading 12 files', status: 'running' }]);
}
