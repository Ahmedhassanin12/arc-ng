import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAlertImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLockKeyhole } from '@ng-icons/lucide';

@Component({
  selector: 'app-alert-one-line-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAlertImports, NgIcon],
  providers: [provideIcons({ lucideLockKeyhole })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div hlmAlert class="max-w-md">
      <ng-icon name="lucideLockKeyhole" aria-hidden="true" />
      <p hlmAlertTitle>Only owners can change this page. <a href="/docs">Read about roles</a></p>
    </div>
  `,
})
export class AlertOneLineExample {}
