import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmPopoverImports } from '@arc-ng/ui';

@Component({
  selector: 'app-popover-alignment-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmPopoverImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap justify-center gap-3">
      @for (side of sides; track side) {
        <hlm-popover [align]="side">
          <button hlmBtn variant="outline" type="button" hlmPopoverTrigger>Align {{ side }}</button>
          <hlm-popover-content *hlmPopoverPortal class="w-56 text-sm">Lines up with the {{ side }} of the button.</hlm-popover-content>
        </hlm-popover>
      }
    </div>
  `,
})
export class PopoverAlignmentExample {
  protected readonly sides = ['start', 'center', 'end'] as const;
}
