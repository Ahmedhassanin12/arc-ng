import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { ArcSegmented, HlmButtonImports, type SegmentOption } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArchive, lucideArchiveRestore, lucideMail, lucideMailOpen } from '@ng-icons/lucide';

export type NotificationTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

export interface InboxNotification {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  readonly timestamp: string;
  readonly category?: string;
  readonly tone?: NotificationTone;
  readonly read?: boolean;
  readonly archived?: boolean;
  readonly actionLabel?: string;
  readonly secondaryActionLabel?: string;
  readonly actor?: string;
  readonly actorInitials?: string;
  readonly quote?: string;
  readonly group?: string;
}

type InboxView = 'all' | 'unread' | 'archived';

/** Independently authored demo-only preview for the `notifications-inbox` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-notifications-inbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSegmented, HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideArchive, lucideArchiveRestore, lucideMail, lucideMailOpen })],
  host: { class: 'block min-w-0' },
  template: `
    <div class="rounded-lg border border-border bg-card text-sm shadow-panel">
      <div class="flex items-center justify-between gap-3 px-5 pt-4">
        <h2 class="text-title font-semibold">{{ title() }}</h2>
        <button hlmBtn variant="ghost" size="sm" type="button" class="pointer-coarse:min-h-11" [disabled]="!fresh()" (click)="markAllRead.emit()">Read all</button>
      </div>
      <div class="px-5 py-4">
        <arc-segmented label="Show" [options]="views" [value]="filter()" (valueChange)="$event && filter.set($event)" />
      </div>
      @for (note of listed(); track note.id) {
        <div class="flex gap-2 border-t border-border py-3 ps-5 pe-3">
          <div class="min-w-0 flex-1">
            <p [class]="note.read ? 'text-muted-foreground' : 'font-semibold'">
              {{ note.title }}
              @if (!note.read) {
                <span class="ms-1 rounded-sm bg-accent px-1.5 text-xs/5 font-medium">New</span>
              }
            </p>
            <p class="text-muted-foreground">{{ note.body }}</p>
            <p class="mt-1 text-xs text-muted-foreground">{{ note.timestamp }}</p>
            @if (note.actionLabel) {
              <button hlmBtn variant="outline" size="sm" type="button" class="mt-2 pointer-coarse:min-h-11" (click)="actionClick.emit(note)">{{ note.actionLabel }}</button>
            }
          </div>
          @if (note.archived) {
            <button hlmBtn variant="ghost" size="icon-sm" type="button" class="pointer-coarse:size-11" [attr.aria-label]="'Bring back ' + note.title" (click)="unarchive.emit(note)"><ng-icon name="lucideArchiveRestore" aria-hidden="true" /></button>
          } @else {
            <button hlmBtn variant="ghost" size="icon-sm" type="button" class="pointer-coarse:size-11" [attr.aria-label]="(note.read ? 'Set as unread: ' : 'Set as read: ') + note.title" (click)="(note.read ? markUnread : markRead).emit(note)"><ng-icon [name]="note.read ? 'lucideMail' : 'lucideMailOpen'" aria-hidden="true" /></button>
            <button hlmBtn variant="ghost" size="icon-sm" type="button" class="pointer-coarse:size-11" [attr.aria-label]="'Put away ' + note.title" (click)="archive.emit(note)"><ng-icon name="lucideArchive" aria-hidden="true" /></button>
          }
        </div>
      } @empty {
        <p class="border-t border-border p-8 text-center text-muted-foreground">{{ emptyLabel() }}</p>
      }
      <div class="border-t border-border px-3 py-2 text-end">
        <button hlmBtn variant="ghost" size="sm" type="button" class="pointer-coarse:min-h-11" [disabled]="!done()" (click)="clearRead.emit()">Clear {{ done() }} read</button>
      </div>
    </div>
  `,
})
export class DemoNotificationsInbox {
  readonly title = input('Inbox');
  readonly items = input.required<readonly InboxNotification[]>();
  readonly emptyLabel = input('Nothing here right now.');
  readonly filter = model<InboxView>('all');
  readonly markRead = output<InboxNotification>();
  readonly markUnread = output<InboxNotification>();
  readonly markAllRead = output<void>();
  readonly archive = output<InboxNotification>();
  readonly unarchive = output<InboxNotification>();
  readonly clearRead = output<void>();
  readonly actionClick = output<InboxNotification>();
  readonly secondaryActionClick = output<InboxNotification>();

  protected readonly views: SegmentOption<InboxView>[] = [
    { value: 'all', label: 'All' },
    { value: 'unread', label: 'Unread' },
    { value: 'archived', label: 'Archived' },
  ];
  private readonly current = computed(() => this.items().filter((note) => !note.archived));
  protected readonly done = computed(() => this.current().filter((note) => note.read).length);
  protected readonly fresh = computed(() => this.current().length - this.done());
  protected readonly listed = computed(() => {
    if (this.filter() === 'archived') return this.items().filter((note) => note.archived);
    return this.filter() === 'unread' ? this.current().filter((note) => !note.read) : this.current();
  });
}
