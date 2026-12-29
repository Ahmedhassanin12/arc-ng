import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoToolUsage, type ToolStat } from '../../demo-tool-usage';

@Component({
  selector: 'app-tool-usage-healthy-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoToolUsage],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-tool-usage [tools]="tools()" period="today" />
  `,
})
export class ToolUsageHealthyExample {
  protected readonly tools = signal<readonly ToolStat[]>([
    { id: 'docs', name: 'search_docs', calls: 210, success: 100, medianMs: 390 },
    { id: 'read', name: 'read_file', calls: 140, success: 99.3, medianMs: 75 },
  ]);
}
