import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmSliderImports } from '@arc-ng/ui';

@Component({
  selector: 'app-slider-range-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSliderImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-3 text-sm">
      <div class="flex justify-between">
        <span id="slider-range" class="font-medium">Order value</span>
        <span class="text-muted-foreground tabular-nums">\${{ price()[0] }} to \${{ price()[1] }}</span>
      </div>
      <hlm-slider
        [value]="price()"
        (valueChange)="price.set($event)"
        [min]="0"
        [max]="1000"
        [step]="50"
        aria-labelledby="slider-range"
        [valueText]="dollars"
      />
    </div>
  `,
})
export class SliderRangeExample {
  protected readonly price = signal([200, 750]);
  protected readonly dollars = (value: number) => `$${value}`;
}
