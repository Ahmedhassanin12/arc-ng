import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoUsageMeter, type UsageSegment } from '../../demo-usage-meter';

@Component({
  selector: 'app-usage-meter-parts-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoUsageMeter],
  host: { class: 'mx-auto block max-w-md min-w-0' },
  template: `
    <app-demo-usage-meter title="Context of this chat" [segments]="parts" [limit]="200000" />
  `,
})
export class UsageMeterPartsExample {
  protected readonly parts: readonly UsageSegment[] = [
    { id: 'messages', label: 'Messages', value: 46_000 },
    { id: 'files', label: 'Files', value: 72_000 },
    { id: 'tools', label: 'Tool results', value: 18_000 },
  ];
}
