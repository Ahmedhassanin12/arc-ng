import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCheckboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-checkbox-brand-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCheckboxImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap gap-x-8 gap-y-3 text-sm">
      @for (colour of colours; track colour.name) {
        <label class="flex items-center gap-2 pointer-coarse:min-h-11" [style.--primary]="colour.value">
          <hlm-checkbox [checked]="true" />
          {{ colour.name }}
        </label>
      }
    </div>
  `,
})
export class CheckboxBrandExample {
  protected readonly colours = [
    { name: 'Blue', value: 'var(--chart-1)' },
    { name: 'Teal', value: 'var(--chart-2)' },
    { name: 'Magenta', value: 'var(--chart-4)' },
    { name: 'Olive', value: 'var(--chart-5)' },
  ];
}
