import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAlertImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideInfo, lucideOctagonX, lucideTriangleAlert } from '@ng-icons/lucide';

@Component({
  selector: 'app-alert-soft-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAlertImports, NgIcon],
  providers: [provideIcons({ lucideCircleCheck, lucideInfo, lucideOctagonX, lucideTriangleAlert })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-lg gap-3">
      <div hlmAlert appearance="soft">
        <ng-icon name="lucideInfo" aria-hidden="true" />
        <p hlmAlertTitle>A new version is ready</p>
        <p hlmAlertDescription>It installs the next time you open the app.</p>
      </div>
      <div hlmAlert appearance="soft" variant="success">
        <ng-icon name="lucideCircleCheck" aria-hidden="true" />
        <p hlmAlertTitle>All set</p>
        <p hlmAlertDescription>Your changes have been saved.</p>
      </div>
      <div hlmAlert appearance="soft" variant="warning">
        <ng-icon name="lucideTriangleAlert" aria-hidden="true" />
        <p hlmAlertTitle>Your card expires this month</p>
        <p hlmAlertDescription>Add a new one to keep your plan.</p>
      </div>
      <div hlmAlert appearance="soft" variant="destructive">
        <ng-icon name="lucideOctagonX" aria-hidden="true" />
        <p hlmAlertTitle>The export failed</p>
        <p hlmAlertDescription>Check your connection and try again.</p>
      </div>
    </div>
  `,
})
export class AlertSoftExample {}
