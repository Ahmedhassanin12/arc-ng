import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmTooltipImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideRotateCw } from '@ng-icons/lucide';

@Component({
  selector: 'app-tooltip-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmTooltipImports, NgIcon],
  providers: [provideIcons({ lucideRotateCw })],
  template: `
    <button
      hlmBtn
      variant="outline"
      size="icon"
      type="button"
      aria-label="Sync now"
      hlmTooltip="Last synced 4 minutes ago"
    >
      <ng-icon name="lucideRotateCw" aria-hidden="true" />
    </button>
  `,
})
export class TooltipDemo {}
