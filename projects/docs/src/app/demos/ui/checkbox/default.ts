import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmCheckboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-checkbox-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCheckboxImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <label class="flex items-center gap-2 pointer-coarse:min-h-11 text-sm">
      <hlm-checkbox [checked]="accepted()" (checkedChange)="accepted.set($event)" />
      Send invoices by email
    </label>
  `,
})
export class CheckboxDefaultExample {
  protected readonly accepted = signal(true);
}
