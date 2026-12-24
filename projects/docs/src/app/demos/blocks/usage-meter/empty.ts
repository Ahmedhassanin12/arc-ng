import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoUsageMeter } from '../../demo-usage-meter';

@Component({
  selector: 'app-usage-meter-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoUsageMeter],
  host: { class: 'mx-auto block max-w-md min-w-0' },
  template: `
    <app-demo-usage-meter title="Context of this chat" emptyLabel="Nothing used yet. Ask your first question." [segments]="[]" [limit]="200000" />
  `,
})
export class UsageMeterEmptyExample {}
