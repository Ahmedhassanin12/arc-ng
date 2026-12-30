import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmPopoverImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideInfo } from '@ng-icons/lucide';

@Component({
  selector: 'app-popover-explanation-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmPopoverImports, NgIcon],
  providers: [provideIcons({ lucideInfo })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <p class="flex items-center gap-1 text-sm">
      Net revenue retention
      <hlm-popover sideOffset="6">
        <button hlmBtn variant="ghost" size="icon-sm" type="button" hlmPopoverTrigger aria-label="What is net revenue retention?">
          <ng-icon name="lucideInfo" aria-hidden="true" />
        </button>
        <hlm-popover-content *hlmPopoverPortal class="text-sm/6">
          <h2 hlmPopoverTitle class="sr-only">Net revenue retention</h2>
          <p>Revenue from last year's customers today, divided by their revenue a year ago. Over 100% means they grew.</p>
        </hlm-popover-content>
      </hlm-popover>
    </p>
  `,
})
export class PopoverExplanationExample {}
