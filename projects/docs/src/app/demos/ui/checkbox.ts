import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmCheckboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-checkbox-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCheckboxImports],
  template: `
    <div class="grid gap-3 text-sm">
      <label class="flex items-center gap-2">
        <hlm-checkbox [checked]="invoices()" (checkedChange)="invoices.set($event)" />
        Send invoices by email
      </label>
      <label class="flex items-center gap-2">
        <hlm-checkbox [checked]="alerts()" (checkedChange)="alerts.set($event)" />
        Warn me at 80% of my plan
      </label>
    </div>
  `,
})
export class CheckboxDemo {
  protected readonly invoices = signal(true);
  protected readonly alerts = signal(false);
}
