import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoToolUsage, type ToolStat } from '../../demo-tool-usage';

@Component({
  selector: 'app-tool-usage-week-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoToolUsage],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-tool-usage [tools]="tools()" />
  `,
})
export class ToolUsageWeekExample {
  protected readonly tools = signal<readonly ToolStat[]>([
    { id: 'docs', name: 'search_docs', calls: 1840, success: 99.6, medianMs: 420 },
    { id: 'read', name: 'read_file', calls: 1210, success: 100, medianMs: 80 },
    { id: 'test', name: 'run_tests', calls: 640, success: 94.2, medianMs: 6100 },
    { id: 'mail', name: 'send_email', calls: 310, success: 98.7, medianMs: 1200 },
    { id: 'ticket', name: 'create_ticket', calls: 190, success: 91, medianMs: 2400, note: 'Timeouts since the helpdesk changed its API.' },
  ]);
}
