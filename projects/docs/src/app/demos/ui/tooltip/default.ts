import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmTooltipImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideDownload } from '@ng-icons/lucide';

@Component({
  selector: 'app-tooltip-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmTooltipImports, NgIcon],
  providers: [provideIcons({ lucideDownload })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="outline" size="icon" type="button" aria-label="Download report" hlmTooltip="Download report">
      <ng-icon name="lucideDownload" aria-hidden="true" />
    </button>
  `,
})
export class TooltipDefaultExample {}
