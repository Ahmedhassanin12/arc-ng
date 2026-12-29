import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmComboboxImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-combobox-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmComboboxImports, HlmLabelImports, ReactiveFormsModule],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-60 gap-1.5">
      <label hlmLabel for="currency">Currency</label>
      <hlm-combobox [formControl]="currency">
        <hlm-combobox-input inputId="currency" placeholder="Search currencies" />
        <hlm-combobox-content *hlmComboboxPortal>
          <hlm-combobox-empty>No currency matches.</hlm-combobox-empty>
          <hlm-combobox-list aria-label="Currencies">
            @for (code of currencies; track code) {
              <hlm-combobox-item [value]="code">{{ code }}</hlm-combobox-item>
            }
          </hlm-combobox-list>
        </hlm-combobox-content>
      </hlm-combobox>
      <p class="min-h-5 text-sm text-danger" role="alert">
        @if (currency.touched && currency.invalid) {
          Choose a currency.
        }
      </p>
    </div>
  `,
})
export class ComboboxFormExample {
  protected readonly currencies = ['EGP', 'EUR', 'GBP', 'USD'];
  protected readonly currency = new FormControl<string | null>(null, Validators.required);
}
