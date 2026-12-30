import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmRadioGroupImports } from '@arc-ng/ui';

@Component({
  selector: 'app-radio-group-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmRadioGroupImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-radio-group class="text-sm" aria-label="Billing period" value="month">
      <label class="flex cursor-pointer items-center gap-2.5 pointer-coarse:min-h-11"><hlm-radio value="month" /> Every month</label>
      <label class="flex cursor-pointer items-center gap-2.5 pointer-coarse:min-h-11"><hlm-radio value="year" /> Every year</label>
    </hlm-radio-group>
  `,
})
export class RadioGroupDefaultExample {}
