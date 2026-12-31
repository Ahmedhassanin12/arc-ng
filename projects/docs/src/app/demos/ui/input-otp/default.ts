import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmFieldImports, HlmInputOtpImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-otp-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmFieldImports, HlmInputOtpImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field class="w-full max-w-xs">
      <label hlmFieldLabel>Code from your app</label>
      <hlm-input-otp [(value)]="code" />
    </hlm-field>
  `,
})
export class InputOtpDefaultExample {
  protected readonly code = signal('');
}
