import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmFieldImports, HlmInputOtpImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-otp-groups-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmFieldImports, HlmInputOtpImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field class="w-full max-w-xs">
      <label hlmFieldLabel>Code from your email</label>
      <hlm-input-otp [groupSize]="3" value="482" />
    </hlm-field>
  `,
})
export class InputOtpGroupsExample {}
