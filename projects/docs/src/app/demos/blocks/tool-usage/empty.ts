import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoToolUsage, type ToolStat } from '../../demo-tool-usage';

@Component({
  selector: 'app-tool-usage-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoToolUsage],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-tool-usage [tools]="tools()" />
  `,
})
export class ToolUsageEmptyExample {
  protected readonly tools = signal<readonly ToolStat[]>([]);
}
