import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcNumberInput, HlmFieldImports } from '@arc-ng/ui';

@Component({
  selector: 'app-number-input-currency-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcNumberInput, HlmFieldImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-4">
      <hlm-field>
        <label hlmFieldLabel>Monthly budget</label>
        <arc-number-input [min]="0" [step]="50" [format]="dollars" [(value)]="budget" />
      </hlm-field>
      <hlm-field>
        <label hlmFieldLabel>Discount</label>
        <arc-number-input [min]="0" [max]="1" [step]="0.05" [format]="percent" [(value)]="discount" />
      </hlm-field>
    </div>
  `,
})
export class NumberInputCurrencyExample {
  protected readonly dollars: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD' };
  protected readonly percent: Intl.NumberFormatOptions = { style: 'percent' };
  protected readonly budget = signal<number | null>(1200);
  protected readonly discount = signal<number | null>(0.15);
}
