import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAlertImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideCircleCheck, lucideInfo, lucideTriangleAlert } from '@ng-icons/lucide';

@Component({
  selector: 'app-alert-kinds-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAlertImports, NgIcon],
  providers: [provideIcons({ lucideCircleAlert, lucideCircleCheck, lucideInfo, lucideTriangleAlert })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-md gap-3">
      <div hlmAlert>
        <ng-icon name="lucideInfo" aria-hidden="true" />
        <p hlmAlertTitle>Maintenance on Sunday</p>
        <p hlmAlertDescription>Reports are read only from 02:00 to 03:00.</p>
      </div>
      <div hlmAlert variant="success">
        <ng-icon name="lucideCircleCheck" aria-hidden="true" />
        <p hlmAlertTitle>Domain verified</p>
        <p hlmAlertDescription>Emails are now sent from northstar.example.</p>
      </div>
      <div hlmAlert variant="warning">
        <ng-icon name="lucideTriangleAlert" aria-hidden="true" />
        <p hlmAlertTitle>2 seats left</p>
        <p hlmAlertDescription>Add seats before you invite the whole team.</p>
      </div>
      <div hlmAlert variant="destructive">
        <ng-icon name="lucideCircleAlert" aria-hidden="true" />
        <p hlmAlertTitle>Payment failed</p>
        <p hlmAlertDescription>Your bank declined the card ending in 4242. Try another card.</p>
      </div>
    </div>
  `,
})
export class AlertKindsExample {}
