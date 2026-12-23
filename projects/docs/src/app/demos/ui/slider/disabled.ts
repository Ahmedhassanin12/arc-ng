import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSliderImports } from '@arc-ng/ui';

@Component({
  selector: 'app-slider-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSliderImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-slider class="w-full max-w-xs" [value]="[60]" disabled aria-label="Storage, set by your plan" />
  `,
})
export class SliderDisabledExample {}
