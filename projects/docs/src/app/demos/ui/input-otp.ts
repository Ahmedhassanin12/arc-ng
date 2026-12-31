import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmFieldImports, HlmInputOtpImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-otp-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmFieldImports, HlmInputOtpImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field class="w-full max-w-xs">
      <label hlmFieldLabel>Code from your email</label>
      <hlm-input-otp [groupSize]="3" [(value)]="code" (completed)="sent.set($event)" />
      <p hlmFieldDescription aria-live="polite">
        {{ sent() && code() === sent() ? 'Code complete' : hint }}
      </p>
    </hlm-field>
  `,
})
export class InputOtpDemo {
  protected readonly hint = 'Six digits, sent to maya@northstar.example';
  protected readonly code = signal('');
  protected readonly sent = signal('');
}
