import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoTopBar, type TopBarBreadcrumb, type TopBarUser } from '../../demo-top-bar';

@Component({
  selector: 'app-top-bar-without-menu-button-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoTopBar],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-top-bar [showMenuButton]="false" [notifications]="[]" [breadcrumbs]="trail" [user]="user" />
  `,
})
export class TopBarWithoutMenuButtonExample {
  protected readonly user: TopBarUser = { name: 'Maya Patel', email: 'maya@northstar.example', initials: 'MP' };
  protected readonly trail: readonly TopBarBreadcrumb[] = [
    { id: 'home', label: 'Northstar Labs' },
    { id: 'customers', label: 'Customers' },
    { id: 'helios', label: 'Helios Freight' },
  ];
}
