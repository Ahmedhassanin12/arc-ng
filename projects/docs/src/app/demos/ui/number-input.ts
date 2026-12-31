import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcNumberInput, HlmFieldImports } from '@arc-ng/ui';

@Component({
  selector: 'app-number-input-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcNumberInput, HlmFieldImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field class="w-full max-w-48">
      <label hlmFieldLabel>Seats</label>
      <arc-number-input [min]="1" [max]="50" [(value)]="seats" />
      <p hlmFieldDescription>From 1 to 50</p>
    </hlm-field>
  `,
})
export class NumberInputDemo {
  protected readonly seats = signal<number | null>(5);
}
