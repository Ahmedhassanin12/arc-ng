import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmSliderImports } from '@arc-ng/ui';

@Component({
  selector: 'app-slider-steps-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSliderImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-3 text-sm">
      <span id="slider-steps" class="font-medium">{{ seats()[0] }} seats</span>
      <hlm-slider
        [value]="seats()"
        (valueChange)="seats.set($event)"
        [min]="5"
        [max]="25"
        [step]="5"
        showTicks
        aria-labelledby="slider-steps"
      />
    </div>
  `,
})
export class SliderStepsExample {
  protected readonly seats = signal([15]);
}
