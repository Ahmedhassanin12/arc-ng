import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcActivityFeed } from '@arc-ng/blocks';

@Component({
  selector: 'app-activity-feed-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcActivityFeed],
  host: { class: 'block min-w-0' },
  template: `
    <arc-activity-feed title="Activity" [items]="[]" [loading]="true" [skeletonItems]="3" />
  `,
})
export class ActivityFeedLoadingExample {}
