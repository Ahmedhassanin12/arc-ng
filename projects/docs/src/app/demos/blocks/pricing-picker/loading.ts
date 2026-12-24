import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcPricingPicker } from '@arc-ng/blocks';

@Component({
  selector: 'app-pricing-picker-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPricingPicker],
  host: { class: 'block min-w-0' },
  template: `
    <arc-pricing-picker title="Plans" [plans]="[]" [loading]="true" />
  `,
})
export class PricingPickerLoadingExample {}
