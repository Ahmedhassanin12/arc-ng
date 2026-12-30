import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmSliderImports } from '@arc-ng/ui';

@Component({
  selector: 'app-slider-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSliderImports],
  template: `
    <div class="grid w-full max-w-xs gap-3 text-sm">
      <div class="flex justify-between">
        <span id="seats-label" class="font-medium">Seats</span>
        <span class="text-muted-foreground">{{ seats()[0] }} of 50</span>
      </div>
      <hlm-slider
        [value]="seats()"
        (valueChange)="seats.set($event)"
        [min]="1"
        [max]="50"
        aria-labelledby="seats-label"
        [valueText]="seatsText"
      />
    </div>
  `,
})
export class SliderDemo {
  protected readonly seats = signal([12]);
  protected readonly seatsText = (value: number) => `${value} seats`;
}
