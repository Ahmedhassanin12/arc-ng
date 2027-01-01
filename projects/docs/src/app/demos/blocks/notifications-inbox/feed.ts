import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';
import { DemoNotificationsInbox, type InboxNotification } from '../../demo-notifications-inbox';

@Component({
  selector: 'app-notifications-inbox-feed-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoNotificationsInbox, HlmButtonImports],
  host: { class: 'mx-auto block max-w-md min-w-0' },
  template: `
    <app-demo-notifications-inbox
      title="Notifications"
      [items]="items()"
      (markRead)="setRead($event.id, true)"
      (markUnread)="setRead($event.id, false)"
      (markAllRead)="readAll()"
      (archive)="archiveItem($event)"
      (unarchive)="restoreItem($event.id)"
      (clearRead)="clearAllRead()"
      (actionClick)="notice.set($event.actionLabel + ' clicked on ' + $event.title)"
      (secondaryActionClick)="notice.set($event.secondaryActionLabel + ' clicked on ' + $event.title)"
    />
    @if (notice()) {
      <div class="mt-3 flex items-center justify-center gap-2 text-sm text-muted-foreground" role="status">
        <span>{{ notice() }}</span>
        @if (undoSnapshot()) {
          <button hlmBtn variant="outline" size="xs" type="button" (click)="undo()">Undo</button>
        }
      </div>
    }
  `,
})
export class NotificationsInboxFeedExample {
  protected readonly notice = signal('');
  protected readonly undoSnapshot = signal<readonly InboxNotification[] | null>(null);
  protected readonly items = signal<readonly InboxNotification[]>([
    {
      id: 'n-1',
      title: 'Review requested',
      body: 'Emma shared the final interaction pass for your feedback.',
      timestamp: '2m',
      tone: 'primary',
      actorInitials: 'EM',
      actionLabel: 'Review',
    },
    {
      id: 'n-2',
      title: 'Handoff ready',
      body: 'Marcus prepared the component notes for the team.',
      timestamp: '18m',
      tone: 'primary',
      actorInitials: 'MK',
    },
    {
      id: 'n-3',
      title: 'A check needs attention',
      body: 'The release checklist has one open item.',
      timestamp: '42m',
      tone: 'warning',
    },
    {
      id: 'n-4',
      title: 'Build published',
      body: 'The latest preview is ready to share.',
      timestamp: '1h',
      tone: 'success',
      read: true,
    },
    {
      id: 'n-5',
      title: 'Comment resolved',
      body: 'Ava closed the note on the button states.',
      timestamp: 'Yesterday',
      tone: 'neutral',
      actorInitials: 'AV',
      read: true,
    },
    {
      id: 'n-6',
      title: 'SSO certificate renewed',
      body: 'SAML metadata updated across workspace members.',
      timestamp: '3d',
      tone: 'neutral',
      read: true,
      archived: true,
    },
  ]);

  protected setRead(id: string, read: boolean): void {
    this.undoSnapshot.set(null);
    this.items.update((list) => list.map((item) => (item.id === id ? { ...item, read } : item)));
    this.notice.set(read ? 'Marked as read.' : 'Marked as unread.');
  }

  protected readAll(): void {
    this.undoSnapshot.set(null);
    this.items.update((list) => list.map((item) => (item.archived ? item : { ...item, read: true })));
    this.notice.set('All notifications marked as read.');
  }

  protected archiveItem(item: InboxNotification): void {
    this.undoSnapshot.set(this.items());
    this.items.update((list) => list.map((entry) => (entry.id === item.id ? { ...entry, archived: true, read: true } : entry)));
    this.notice.set('Archived ' + item.title + '.');
  }

  protected restoreItem(id: string): void {
    this.undoSnapshot.set(null);
    this.items.update((list) => list.map((entry) => (entry.id === id ? { ...entry, archived: false } : entry)));
    this.notice.set('Restored notification.');
  }

  protected clearAllRead(): void {
    const current = this.items();
    const removedCount = current.filter((item) => !!item.read && !item.archived).length;
    if (!removedCount) return;
    this.undoSnapshot.set(current);
    this.items.update((list) => list.map((entry) => (entry.read && !entry.archived ? { ...entry, archived: true } : entry)));
    this.notice.set(removedCount === 1 ? 'Cleared 1 read item.' : `Cleared ${removedCount} read items.`);
  }

  protected undo(): void {
    const prev = this.undoSnapshot();
    if (!prev) return;
    this.items.set(prev);
    this.undoSnapshot.set(null);
    this.notice.set('Undid last change.');
  }
}
