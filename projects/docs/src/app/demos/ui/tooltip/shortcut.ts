import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmTooltipImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSave } from '@ng-icons/lucide';

@Component({
  selector: 'app-tooltip-shortcut-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmTooltipImports, NgIcon],
  providers: [provideIcons({ lucideSave })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="outline" size="icon" type="button" aria-label="Save" aria-keyshortcuts="Control+S" [hlmTooltip]="tip">
      <ng-icon name="lucideSave" aria-hidden="true" />
    </button>
    <ng-template #tip>
      Save
      <kbd class="ms-1 font-sans text-xs opacity-80">Ctrl S</kbd>
    </ng-template>
  `,
})
export class TooltipShortcutExample {}
