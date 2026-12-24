import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcActivityFeed } from '@arc-ng/blocks';

@Component({
  selector: 'app-activity-feed-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcActivityFeed],
  host: { class: 'block min-w-0' },
  template: `
    <arc-activity-feed title="Activity" [items]="[]" emptyTitle="Nothing has happened yet" emptyDescription="Payments, releases and security changes will appear here." />
  `,
})
export class ActivityFeedEmptyExample {}
