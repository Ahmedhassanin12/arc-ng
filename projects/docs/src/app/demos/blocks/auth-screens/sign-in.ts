import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcAuthScreens, type AuthMode } from '@arc-ng/blocks';

@Component({
  selector: 'app-auth-screens-sign-in-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcAuthScreens],
  host: { class: 'block min-w-0' },
  template: `
    <arc-auth-screens brandName="Northstar" [(mode)]="mode" />
  `,
})
export class AuthScreensSignInExample {
  protected readonly mode = signal<AuthMode>('sign-in');
}
