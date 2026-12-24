import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoUsageMeter, type UsageSegment } from '../../demo-usage-meter';

@Component({
  selector: 'app-usage-meter-compact-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoUsageMeter],
  host: { class: 'mx-auto block max-w-md min-w-0' },
  template: `
    <div class="flex items-center justify-between rounded-lg border border-border bg-card py-2 ps-4 pe-2">
      <p class="text-sm font-medium">Ask your data</p>
      <app-demo-usage-meter title="Context" [compact]="true" [segments]="parts" [limit]="200000" />
    </div>
  `,
})
export class UsageMeterCompactExample {
  protected readonly parts: readonly UsageSegment[] = [
    { id: 'messages', label: 'Messages', value: 46_000 },
    { id: 'files', label: 'Files', value: 72_000 },
    { id: 'tools', label: 'Tool results', value: 18_000 },
  ];
}
