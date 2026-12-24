import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoTopBar, type TopBarUser } from '../../demo-top-bar';

@Component({
  selector: 'app-top-bar-no-notifications-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoTopBar],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-top-bar [breadcrumbs]="[{ id: 'inbox', label: 'Inbox' }]" [notifications]="[]" [user]="user" />
  `,
})
export class TopBarNoNotificationsExample {
  protected readonly user: TopBarUser = { name: 'Maya Patel', email: 'maya@northstar.example', initials: 'MP' };
}
