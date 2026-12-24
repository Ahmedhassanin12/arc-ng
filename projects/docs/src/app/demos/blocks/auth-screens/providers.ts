import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcAuthScreens } from '@arc-ng/blocks';

@Component({
  selector: 'app-auth-screens-providers-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcAuthScreens],
  host: { class: 'block min-w-0' },
  template: `
    <arc-auth-screens brandName="Northstar" [providers]="providers" />
  `,
})
export class AuthScreensProvidersExample {
  protected readonly providers = [
    { id: 'google', label: 'Continue with Google' },
    { id: 'saml', label: 'Continue with single sign-on' },
  ];
}
