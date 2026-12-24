import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcAuthScreens } from '@arc-ng/blocks';

@Component({
  selector: 'app-auth-screens-submitting-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcAuthScreens],
  host: { class: 'block min-w-0' },
  template: `
    <arc-auth-screens brandName="Northstar" [submitting]="true" />
  `,
})
export class AuthScreensSubmittingExample {}
