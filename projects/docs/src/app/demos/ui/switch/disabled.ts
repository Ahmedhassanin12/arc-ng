import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmLabelImports, HlmSwitchImports } from '@arc-ng/ui';

@Component({
  selector: 'app-switch-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmSwitchImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex items-center gap-3">
      <hlm-switch inputId="switch-disabled" [checked]="true" disabled />
      <label hlmLabel for="switch-disabled" class="text-muted-foreground">Daily backups (part of your plan)</label>
    </div>
  `,
})
export class SwitchDisabledExample {}
