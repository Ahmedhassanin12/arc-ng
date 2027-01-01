import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoNotificationsInbox } from '../../demo-notifications-inbox';

@Component({
  selector: 'app-notifications-inbox-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoNotificationsInbox],
  host: { class: 'mx-auto block max-w-md min-w-0' },
  template: `
    <app-demo-notifications-inbox [items]="[]" emptyLabel="You are all caught up." />
  `,
})
export class NotificationsInboxEmptyExample {}
