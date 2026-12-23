import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcCountUp, HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-count-up-percent-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCountUp, HlmButtonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex items-center gap-6">
      <arc-count-up class="w-24 text-figure font-semibold" [value]="rate()" format="percent" [fractionDigits]="1" />
      <button hlmBtn variant="outline" size="sm" type="button" (click)="rate.set(rate() === 0.045 ? 0.062 : 0.045)">
        Change the period
      </button>
    </div>
  `,
})
export class CountUpPercentExample {
  protected readonly rate = signal(0.045);
}
