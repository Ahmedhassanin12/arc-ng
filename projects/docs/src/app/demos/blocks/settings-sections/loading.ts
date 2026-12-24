import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoSettingsSections, type SettingsProfile } from '../../demo-settings-sections';

const PROFILE: SettingsProfile = {
  name: 'Maya Patel',
  email: 'maya@northstar.example',
  role: 'Operations',
  timezone: 'Europe/Berlin',
  bio: '',
  emailUpdates: true,
  securityAlerts: true,
};

@Component({
  selector: 'app-settings-sections-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoSettingsSections],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-settings-sections [profile]="profile" [loading]="true" />
  `,
})
export class SettingsSectionsLoadingExample {
  protected readonly profile = PROFILE;
}
