import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmFieldImports, HlmInputOtpImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-otp-letters-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmFieldImports, HlmInputOtpImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field class="w-full max-w-xs">
      <label hlmFieldLabel>Recovery code</label>
      <hlm-input-otp [length]="8" [groupSize]="4" characters="[A-Za-z0-9]" inputMode="text" value="K7P2" />
    </hlm-field>
  `,
})
export class InputOtpLettersExample {}
