import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoNotificationsInbox, type InboxNotification } from '../../demo-notifications-inbox';

@Component({
  selector: 'app-notifications-inbox-unread-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoNotificationsInbox],
  host: { class: 'mx-auto block max-w-md min-w-0' },
  template: `
    <app-demo-notifications-inbox
      title="Unread alerts"
      [items]="items"
      [(filter)]="filter"
    />
  `,
})
export class NotificationsInboxUnreadExample {
  protected readonly filter = signal<'all' | 'unread' | 'archived'>('unread');
  protected readonly items: readonly InboxNotification[] = [
    { id: 'u1', title: 'New workspace member', body: 'Omar Haddad joined as Editor.', timestamp: '10m ago', tone: 'primary' },
    { id: 'u2', title: 'Weekly digest sent', body: 'Delivered to 12 teammates.', timestamp: '1d ago', read: true },
  ];
}
