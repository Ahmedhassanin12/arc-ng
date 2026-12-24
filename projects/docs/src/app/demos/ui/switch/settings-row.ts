import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmLabelImports, HlmSwitchImports } from '@arc-ng/ui';

@Component({
  selector: 'app-switch-settings-row-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmSwitchImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex w-full max-w-sm items-center justify-between gap-6 rounded-lg shadow-panel border border-border bg-card p-4">
      <div class="grid gap-1">
        <label hlmLabel for="switch-row">Two-factor sign in</label>
        <p class="text-sm text-muted-foreground">Everyone needs a code as well as a password.</p>
      </div>
      <hlm-switch inputId="switch-row" [checked]="required()" (checkedChange)="required.set($event)" />
    </div>
  `,
})
export class SwitchSettingsRowExample {
  protected readonly required = signal(false);
}
