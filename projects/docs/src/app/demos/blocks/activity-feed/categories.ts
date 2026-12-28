import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcActivityFeed, type ActivityItem } from '@arc-ng/blocks';

const ITEMS: readonly ActivityItem[] = [
  { id: '1', actor: 'Maya Patel', actorInitials: 'MP', action: 'upgraded', target: 'Aether Energy', detail: 'Business plan, 28 more seats', timestamp: '6m ago', category: 'billing', tone: 'success' },
  { id: '2', actor: 'Liam Chen', actorInitials: 'LC', action: 'released', target: 'api-gateway 2.4.1', detail: 'Frankfurt and Virginia', timestamp: '38m ago', category: 'releases', tone: 'primary' },
  { id: '3', actor: 'Hannah Brooks', actorInitials: 'HB', action: 'replaced', target: 'the webhook secret', detail: '4 endpoints use the new one', timestamp: '2h ago', category: 'security', tone: 'warning' },
  { id: '4', actor: 'David Kim', actorInitials: 'DK', action: 'could not charge', target: 'Paperplane Studio', detail: 'The card has expired', timestamp: '5h ago', category: 'billing', tone: 'danger' },
];

@Component({
  selector: 'app-activity-feed-categories-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcActivityFeed],
  host: { class: 'block min-w-0' },
  template: `
    <arc-activity-feed [clickableItems]="false" title="Activity" [items]="items" [categories]="categories" [(category)]="category" />
  `,
})
export class ActivityFeedCategoriesExample {
  protected readonly items = ITEMS;
  protected readonly categories = [
    { value: 'all', label: 'All' },
    { value: 'billing', label: 'Billing' },
    { value: 'releases', label: 'Releases' },
    { value: 'security', label: 'Security' },
  ];
  protected readonly category = signal('all');
}
