import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcStatsOverview, type StatItem } from '@arc-ng/blocks';

const STATS: StatItem[] = [
  { id: 'open', label: 'Open tickets', value: 37, delta: -0.12, lowerIsBetter: true, trend: [52, 49, 50, 46, 44, 41, 37] },
  { id: 'reply', label: 'Minutes to first reply', value: 18, delta: -0.25, lowerIsBetter: true, trend: [31, 28, 27, 25, 24, 20, 18] },
];

@Component({
  selector: 'app-stats-overview-two-figures-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcStatsOverview],
  host: { class: 'block min-w-0' },
  template: `
    <arc-stats-overview title="Support today" [stats]="stats" />
  `,
})
export class StatsOverviewTwoFiguresExample {
  protected readonly stats = STATS;
}
