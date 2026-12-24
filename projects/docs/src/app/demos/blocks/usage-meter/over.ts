import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoUsageMeter, type UsageSegment } from '../../demo-usage-meter';

@Component({
  selector: 'app-usage-meter-over-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoUsageMeter],
  host: { class: 'mx-auto block max-w-md min-w-0' },
  template: `
    <app-demo-usage-meter title="Context of this chat" actionLabel="Summarise the chat" [segments]="parts" [limit]="200000" />
  `,
})
export class UsageMeterOverExample {
  protected readonly parts: readonly UsageSegment[] = [
    { id: 'messages', label: 'Messages', value: 71_000 },
    { id: 'files', label: 'Files', value: 121_000 },
    { id: 'tools', label: 'Tool results', value: 18_000 },
  ];
}
