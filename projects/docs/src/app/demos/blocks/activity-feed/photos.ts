import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcActivityFeed, type ActivityItem } from '@arc-ng/blocks';

const ITEMS: readonly ActivityItem[] = [
  { id: '1', actor: 'Maya Patel', actorInitials: 'MP', actorPhoto: '/people/maya.svg', action: 'upgraded', target: 'Aether Energy', detail: 'Business plan, 28 more seats', timestamp: '6m ago', category: 'billing', tone: 'success' },
  { id: '2', actor: 'Liam Chen', actorInitials: 'LC', actorPhoto: '/people/liam.svg', action: 'released', target: 'api-gateway 2.4.1', detail: 'Frankfurt and Virginia', timestamp: '38m ago', category: 'releases' },
  { id: '3', actor: 'Hannah Brooks', actorInitials: 'HB', action: 'replaced', target: 'the webhook secret', detail: '4 endpoints use the new one', timestamp: '2h ago', category: 'security', tone: 'warning' },
];

@Component({
  selector: 'app-activity-feed-photos-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcActivityFeed],
  host: { class: 'block min-w-0' },
  template: `
    <arc-activity-feed title="Today" [items]="items" (itemSelect)="opened.set($event.detail ?? '')" />
    <p class="mt-3 min-h-5 text-sm text-muted-foreground" role="status">{{ opened() }}</p>
  `,
})
export class ActivityFeedPhotosExample {
  protected readonly items = ITEMS;
  protected readonly opened = signal('');
}
