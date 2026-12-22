import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideRotateCw } from '@ng-icons/lucide';

@Component({
  selector: 'app-button-icon-only-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideRotateCw })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex items-center gap-3">
      <button hlmBtn variant="outline" size="icon-xs" type="button" aria-label="Refresh, extra small">
        <ng-icon name="lucideRotateCw" aria-hidden="true" />
      </button>
      <button hlmBtn variant="outline" size="icon-sm" type="button" aria-label="Refresh, small">
        <ng-icon name="lucideRotateCw" aria-hidden="true" />
      </button>
      <button hlmBtn variant="outline" size="icon" type="button" aria-label="Refresh">
        <ng-icon name="lucideRotateCw" aria-hidden="true" />
      </button>
      <button hlmBtn variant="outline" size="icon-lg" type="button" aria-label="Refresh, large">
        <ng-icon name="lucideRotateCw" aria-hidden="true" />
      </button>
    </div>
  `,
})
export class ButtonIconOnlyExample {}
