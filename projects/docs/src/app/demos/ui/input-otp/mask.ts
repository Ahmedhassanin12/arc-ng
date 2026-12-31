import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmFieldImports, HlmInputOtpImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-otp-mask-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmFieldImports, HlmInputOtpImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field class="w-full max-w-xs">
      <label hlmFieldLabel>PIN</label>
      <hlm-input-otp [length]="4" mask value="12" />
    </hlm-field>
  `,
})
export class InputOtpMaskExample {}
