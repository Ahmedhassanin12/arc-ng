import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmSliderImports } from '@arc-ng/ui';

@Component({
  selector: 'app-slider-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSliderImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-3 text-sm">
      <div class="flex justify-between">
        <span id="slider-default" class="font-medium">Volume</span>
        <span class="text-muted-foreground tabular-nums">{{ volume()[0] }}%</span>
      </div>
      <hlm-slider [value]="volume()" (valueChange)="volume.set($event)" aria-labelledby="slider-default" [valueText]="percent" />
    </div>
  `,
})
export class SliderDefaultExample {
  protected readonly volume = signal([40]);
  protected readonly percent = (value: number) => `${value}%`;
}
