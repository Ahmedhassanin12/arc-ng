import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoTopBar, type TopBarUser } from '../../demo-top-bar';

@Component({
  selector: 'app-top-bar-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoTopBar],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-top-bar [loading]="true" [user]="user" />
  `,
})
export class TopBarLoadingExample {
  protected readonly user: TopBarUser = { name: 'Maya Patel', email: 'maya@northstar.example', initials: 'MP' };
}
