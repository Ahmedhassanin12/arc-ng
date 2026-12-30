import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmSliderImports } from '@arc-ng/ui';

@Component({
  selector: 'app-slider-steps-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSliderImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-3 text-sm">
      <div class="flex justify-between">
        <span id="slider-steps" class="font-medium">Seats</span>
        <span class="text-muted-foreground tabular-nums">{{ seats()[0] }}</span>
      </div>
      <hlm-slider
        [value]="seats()"
        (valueChange)="seats.set($event)"
        [min]="5"
        [max]="25"
        [step]="5"
        showTicks
        aria-labelledby="slider-steps"
        [valueText]="seatsText"
      />
    </div>
  `,
})
export class SliderStepsExample {
  protected readonly seats = signal([15]);
  protected readonly seatsText = (value: number) => `${value} seats`;
}
