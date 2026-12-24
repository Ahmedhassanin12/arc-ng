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
  selector: 'app-settings-sections-saving-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoSettingsSections],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-settings-sections [profile]="profile" [saving]="true" />
  `,
})
export class SettingsSectionsSavingExample {
  protected readonly profile = PROFILE;
}
