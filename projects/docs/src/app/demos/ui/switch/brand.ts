import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmLabelImports, HlmSwitchImports } from '@arc-ng/ui';

@Component({
  selector: 'app-switch-brand-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmSwitchImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap gap-x-8 gap-y-4">
      @for (colour of colours; track colour.name) {
        <div class="flex items-center gap-3" [style.--primary]="colour.value">
          <hlm-switch [inputId]="'switch-' + colour.name" [checked]="true" />
          <label hlmLabel [for]="'switch-' + colour.name">{{ colour.name }}</label>
        </div>
      }
    </div>
  `,
})
export class SwitchBrandExample {
  protected readonly colours = [
    { name: 'Blue', value: 'var(--chart-1)' },
    { name: 'Teal', value: 'var(--chart-2)' },
    { name: 'Magenta', value: 'var(--chart-4)' },
    { name: 'Olive', value: 'var(--chart-5)' },
  ];
}
