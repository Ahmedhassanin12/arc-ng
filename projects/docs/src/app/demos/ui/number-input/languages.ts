import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcNumberInput, HlmFieldImports } from '@arc-ng/ui';

@Component({
  selector: 'app-number-input-languages-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcNumberInput, HlmFieldImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-4">
      @for (language of languages; track language.locale) {
        <hlm-field>
          <label hlmFieldLabel>{{ language.name }}</label>
          <arc-number-input [locale]="language.locale" [step]="0.5" [(value)]="weight" />
        </hlm-field>
      }
    </div>
  `,
})
export class NumberInputLanguagesExample {
  protected readonly languages = [
    { name: 'English', locale: 'en-US' },
    { name: 'German', locale: 'de-DE' },
    { name: 'Arabic (Egypt)', locale: 'ar-EG' },
  ];
  protected readonly weight = signal<number | null>(1234.5);
}
