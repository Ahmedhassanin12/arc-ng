import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAlertImports, HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideInfo, lucideTriangleAlert } from '@ng-icons/lucide';

@Component({
  selector: 'app-alert-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAlertImports, HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideInfo, lucideTriangleAlert })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-lg gap-3">
      <div hlmAlert variant="warning">
        <ng-icon name="lucideTriangleAlert" aria-hidden="true" />
        <p hlmAlertTitle>Your card expires this month</p>
        <p hlmAlertDescription>Add a new one before 31 January to keep your plan.</p>
        <div hlmAlertAction><button hlmBtn variant="outline" size="sm" type="button">Update card</button></div>
      </div>
      <div hlmAlert>
        <ng-icon name="lucideInfo" aria-hidden="true" />
        <p hlmAlertTitle>Exports now include archived projects</p>
        <p hlmAlertDescription>Turn this off in the export settings.</p>
      </div>
    </div>
  `,
})
export class AlertDemo {}
