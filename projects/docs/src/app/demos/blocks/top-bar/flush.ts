import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoTopBar, type TopBarBreadcrumb, type TopBarUser } from '../../demo-top-bar';

@Component({
  selector: 'app-top-bar-flush-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoTopBar],
  host: { class: 'block min-w-0' },
  template: `
    <div class="h-56 overflow-hidden rounded-lg border border-border bg-background">
      <app-demo-top-bar [flush]="true" [breadcrumbs]="trail" [notifications]="[]" [user]="user" />
      <main class="p-6 text-sm text-muted-foreground">Your page</main>
    </div>
  `,
})
export class TopBarFlushExample {
  protected readonly user: TopBarUser = { name: 'Maya Patel', email: 'maya@northstar.example', initials: 'MP' };
  protected readonly trail: readonly TopBarBreadcrumb[] = [
    { id: 'home', label: 'Northstar Labs' },
    { id: 'customers', label: 'Customers' },
    { id: 'helios', label: 'Helios Freight' },
  ];
}
