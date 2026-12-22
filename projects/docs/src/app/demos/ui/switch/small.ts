import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmLabelImports, HlmSwitchImports } from '@arc-ng/ui';

@Component({
  selector: 'app-switch-small-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmSwitchImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex items-center gap-2">
      <hlm-switch inputId="switch-small" size="sm" [checked]="true" />
      <label hlmLabel for="switch-small">Show archived</label>
    </div>
  `,
})
export class SwitchSmallExample {}
