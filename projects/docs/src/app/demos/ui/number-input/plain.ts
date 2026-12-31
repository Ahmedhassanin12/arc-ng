import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcNumberInput, HlmFieldImports } from '@arc-ng/ui';

@Component({
  selector: 'app-number-input-plain-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcNumberInput, HlmFieldImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-field class="w-full max-w-48">
      <label hlmFieldLabel>Year founded</label>
      <arc-number-input placeholder="1998" [showButtons]="false" [min]="1800" [max]="2100" [format]="{ useGrouping: false }" />
    </hlm-field>
  `,
})
export class NumberInputPlainExample {}
