import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmLabelImports, HlmSwitchImports } from '@arc-ng/ui';

@Component({
  selector: 'app-switch-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmSwitchImports],
  template: `
    <div class="flex w-full max-w-xs items-center justify-between gap-4">
      <label hlmLabel for="two-factor">Require two-factor sign in</label>
      <hlm-switch
        inputId="two-factor"
        [checked]="required()"
        (checkedChange)="required.set($event)"
      />
    </div>
  `,
})
export class SwitchDemo {
  protected readonly required = signal(true);
}
