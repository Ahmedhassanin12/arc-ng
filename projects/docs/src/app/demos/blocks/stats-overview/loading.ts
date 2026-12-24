import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcStatsOverview } from '@arc-ng/blocks';

@Component({
  selector: 'app-stats-overview-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcStatsOverview],
  host: { class: 'block min-w-0' },
  template: `
    <arc-stats-overview title="Overview" [stats]="[]" [loading]="true" [skeletonCards]="4" />
  `,
})
export class StatsOverviewLoadingExample {}
