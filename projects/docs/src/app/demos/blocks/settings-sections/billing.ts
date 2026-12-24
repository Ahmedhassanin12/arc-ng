import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoSettingsSections, type SettingsBillingInfo, type SettingsProfile, type SettingsTabId } from '../../demo-settings-sections';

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
  selector: 'app-settings-sections-billing-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoSettingsSections],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-settings-sections [profile]="profile" [billing]="billing" [(activeTab)]="tab" />
  `,
})
export class SettingsSectionsBillingExample {
  protected readonly profile = PROFILE;
  protected readonly tab = signal<SettingsTabId>('billing');
  protected readonly billing: SettingsBillingInfo = {
    planName: 'Growth',
    priceLabel: '$228 a month',
    renewalDate: '21 January 2027',
    seatsUsed: 12,
    seatsLimit: 15,
    paymentMethod: 'Visa ending in 4242',
  };
}
