import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmLabelImports, HlmSwitchImports } from '@arc-ng/ui';

@Component({
  selector: 'app-switch-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmSwitchImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex items-center gap-3">
      <hlm-switch inputId="switch-default" [checked]="on()" (checkedChange)="on.set($event)" />
      <label hlmLabel for="switch-default">Dark sidebar</label>
    </div>
  `,
})
export class SwitchDefaultExample {
  protected readonly on = signal(true);
}
