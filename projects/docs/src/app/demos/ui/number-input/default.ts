import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcNumberInput, HlmFieldImports } from '@arc-ng/ui';

@Component({
  selector: 'app-number-input-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcNumberInput, HlmFieldImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field class="w-full max-w-48">
      <label hlmFieldLabel>Guests</label>
      <arc-number-input [min]="1" [max]="12" [(value)]="guests" />
    </hlm-field>
  `,
})
export class NumberInputDefaultExample {
  protected readonly guests = signal<number | null>(2);
}
