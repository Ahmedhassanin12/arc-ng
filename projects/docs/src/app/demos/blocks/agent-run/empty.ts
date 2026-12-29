import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoAgentRun, type RunStep } from '../../demo-agent-run';

@Component({
  selector: 'app-agent-run-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAgentRun],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-agent-run title="New task" [steps]="steps()" />
  `,
})
export class AgentRunEmptyExample {
  protected readonly steps = signal<readonly RunStep[]>([]);
}
