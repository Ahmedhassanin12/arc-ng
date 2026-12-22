import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmTooltipImports } from '@arc-ng/ui';

@Component({
  selector: 'app-tooltip-sides-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmTooltipImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap justify-center gap-3">
      @for (side of sides; track side) {
        <button hlmBtn variant="outline" type="button" [hlmTooltip]="'Opens on the ' + side" [position]="side">
          {{ side }}
        </button>
      }
    </div>
  `,
})
export class TooltipSidesExample {
  protected readonly sides = ['left', 'top', 'bottom', 'right'] as const;
}
