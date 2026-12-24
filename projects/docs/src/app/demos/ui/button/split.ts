import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown } from '@ng-icons/lucide';

@Component({
  selector: 'app-button-split-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports, NgIcon],
  providers: [provideIcons({ lucideChevronDown })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex" role="group" aria-label="Publish">
      <button hlmBtn type="button" class="w-40 rounded-e-none">{{ action() }}</button>
      <button
        hlmBtn
        type="button"
        size="icon"
        class="ms-px rounded-s-none"
        aria-label="Other ways to publish"
        align="end"
        [hlmDropdownMenuTrigger]="menu"
      >
        <ng-icon name="lucideChevronDown" aria-hidden="true" />
      </button>
    </div>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-48">
        @for (option of options; track option) {
          <button hlmDropdownMenuRadio type="button" [checked]="option === action()" [keepOpen]="false" (triggered)="action.set(option)">
            {{ option }}
            <hlm-dropdown-menu-radio-indicator />
          </button>
        }
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class ButtonSplitExample {
  protected readonly options = ['Publish now', 'Schedule', 'Save as draft'];
  protected readonly action = signal('Publish now');
}
