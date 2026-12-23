import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown, lucidePlus } from '@ng-icons/lucide';

@Component({
  selector: 'app-button-with-icon-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideChevronDown, lucidePlus })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap items-center justify-center gap-3">
      <button hlmBtn type="button">
        <ng-icon name="lucidePlus" aria-hidden="true" />
        Invite member
      </button>
      <button hlmBtn variant="outline" type="button">
        Last 30 days
        <ng-icon name="lucideChevronDown" aria-hidden="true" />
      </button>
    </div>
  `,
})
export class ButtonWithIconExample {}
