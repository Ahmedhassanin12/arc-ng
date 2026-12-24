import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcAuthScreens } from '@arc-ng/blocks';

@Component({
  selector: 'app-auth-screens-success-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcAuthScreens],
  host: { class: 'block min-w-0' },
  template: `
    <arc-auth-screens brandName="Northstar" mode="reset" successMessage="We sent a link to maya@northstar.example. It works for one hour." />
  `,
})
export class AuthScreensSuccessExample {}
