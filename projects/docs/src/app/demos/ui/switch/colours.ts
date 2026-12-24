import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmLabelImports, HlmSwitchImports } from '@arc-ng/ui';

@Component({
  selector: 'app-switch-colours-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmSwitchImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid gap-x-10 gap-y-4 sm:grid-cols-2">
      <div class="flex items-center gap-3">
        <hlm-switch inputId="switch-primary" [checked]="true" />
        <label hlmLabel for="switch-primary">Weekly summary</label>
      </div>
      <div class="flex items-center gap-3">
        <hlm-switch inputId="switch-success" tone="success" [checked]="true" />
        <label hlmLabel for="switch-success">Shop is open</label>
      </div>
      <div class="flex items-center gap-3">
        <hlm-switch inputId="switch-warning" tone="warning" [checked]="true" />
        <label hlmLabel for="switch-warning">Maintenance mode</label>
      </div>
      <div class="flex items-center gap-3">
        <hlm-switch inputId="switch-danger" tone="danger" [checked]="true" />
        <label hlmLabel for="switch-danger">Block all sign-ins</label>
      </div>
    </div>
  `,
})
export class SwitchColoursExample {}
