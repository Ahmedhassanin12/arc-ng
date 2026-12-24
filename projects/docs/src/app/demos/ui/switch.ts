import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmLabelImports, HlmSwitchImports } from '@arc-ng/ui';

@Component({
  selector: 'app-switch-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmSwitchImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="w-full max-w-md divide-y divide-border rounded-lg border border-border bg-card shadow-panel">
      @for (setting of settings; track setting.id) {
        <div class="flex items-center justify-between gap-6 p-4">
          <div>
            <label hlmLabel [for]="setting.id">{{ setting.name }}</label>
            <p class="mt-1 text-sm text-muted-foreground" [id]="setting.id + '-text'">{{ setting.text }}</p>
          </div>
          <hlm-switch [inputId]="setting.id" [tone]="setting.tone" [checked]="setting.on" [aria-describedby]="setting.id + '-text'" />
        </div>
      }
    </div>
  `,
})
export class SwitchDemo {
  protected readonly settings = [
    { id: 'two-factor', name: 'Two-factor sign in', text: 'Everyone needs a code as well as a password.', tone: 'primary', on: true },
    { id: 'shop-open', name: 'Accept orders', text: 'Customers can buy from your shop.', tone: 'success', on: true },
    { id: 'maintenance', name: 'Maintenance mode', text: 'Visitors see a notice instead of the shop.', tone: 'warning', on: false },
  ] as const;
}
