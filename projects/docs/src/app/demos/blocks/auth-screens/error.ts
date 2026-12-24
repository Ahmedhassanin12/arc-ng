import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcAuthScreens } from '@arc-ng/blocks';

@Component({
  selector: 'app-auth-screens-error-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcAuthScreens],
  host: { class: 'block min-w-0' },
  template: `
    <arc-auth-screens brandName="Northstar" errorMessage="Email or password is wrong. Try again or reset your password." />
  `,
})
export class AuthScreensErrorExample {}
