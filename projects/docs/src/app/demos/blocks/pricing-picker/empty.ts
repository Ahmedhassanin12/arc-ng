import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcPricingPicker } from '@arc-ng/blocks';

@Component({
  selector: 'app-pricing-picker-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPricingPicker],
  host: { class: 'block min-w-0' },
  template: `
    <arc-pricing-picker title="Plans" [plans]="[]" emptyTitle="Not available in your country yet" emptyDescription="Write to sales@northstar.example and we will tell you when it is." />
  `,
})
export class PricingPickerEmptyExample {}
