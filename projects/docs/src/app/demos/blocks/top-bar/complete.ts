import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoTopBar, type TopBarBreadcrumb, type TopBarCommand, type TopBarMenuItem, type TopBarNotification, type TopBarUser } from '../../demo-top-bar';

@Component({
  selector: 'app-top-bar-complete-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoTopBar],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-top-bar [breadcrumbs]="trail" [commands]="commands" [notifications]="notifications" [user]="user" [userMenuItems]="menu" />
  `,
})
export class TopBarCompleteExample {
  protected readonly user: TopBarUser = { name: 'Maya Patel', email: 'maya@northstar.example', initials: 'MP' };
  protected readonly trail: readonly TopBarBreadcrumb[] = [
    { id: 'home', label: 'Northstar Labs' },
    { id: 'customers', label: 'Customers' },
    { id: 'helios', label: 'Helios Freight' },
  ];
  protected readonly commands: readonly TopBarCommand[] = [
    { id: 'customers', label: 'Open customers', group: 'Go to', shortcut: 'G C' },
    { id: 'invite', label: 'Invite a teammate', group: 'Actions' },
  ];
  protected readonly notifications: readonly TopBarNotification[] = [
    { id: '1', title: 'Export finished', description: 'Your December report is ready.', time: '4m ago', tone: 'success' },
    { id: '2', title: 'Usage at 80%', description: 'Calls are close to the limit of your plan.', time: '1h ago', tone: 'warning', read: true },
  ];
  protected readonly menu: readonly TopBarMenuItem[] = [
    { id: 'account', label: 'Account' },
    { id: 'sign-out', label: 'Sign out', variant: 'destructive', dividerBefore: true },
  ];
}
