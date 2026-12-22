import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcCountUp, HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-count-up-currency-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCountUp, HlmButtonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex items-center gap-6">
      <arc-count-up class="w-32 text-figure font-semibold" [value]="revenue()" format="currency" />
      <button hlmBtn variant="outline" size="sm" type="button" (click)="revenue.set(revenue() + 1290)">Add a sale</button>
    </div>
  `,
})
export class CountUpCurrencyExample {
  protected readonly revenue = signal(48210);
}
