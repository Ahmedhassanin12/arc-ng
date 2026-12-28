import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmFieldImports, HlmRadioGroupImports } from '@arc-ng/ui';

@Component({
  selector: 'app-radio-group-cards-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmFieldImports, HlmRadioGroupImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-radio-group class="w-full max-w-sm" aria-label="Server region" value="frankfurt">
      @for (region of regions; track region.value) {
        <label hlmFieldLabel>
          <hlm-field orientation="horizontal">
            <hlm-field-content>
              <span hlmFieldTitle>{{ region.name }}</span>
              <span hlmFieldDescription>{{ region.text }}</span>
            </hlm-field-content>
            <hlm-radio [value]="region.value" />
          </hlm-field>
        </label>
      }
    </hlm-radio-group>
  `,
})
export class RadioGroupCardsExample {
  protected readonly regions = [
    { value: 'frankfurt', name: 'Frankfurt', text: 'Data stays in the EU.' },
    { value: 'virginia', name: 'Virginia', text: 'Closest to most of your customers.' },
  ];
}
