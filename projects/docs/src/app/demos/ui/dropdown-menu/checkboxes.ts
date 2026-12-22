import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideColumns3 } from '@ng-icons/lucide';

@Component({
  selector: 'app-dropdown-menu-checkboxes-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports, NgIcon],
  providers: [provideIcons({ lucideColumns3 })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="outline" type="button" [hlmDropdownMenuTrigger]="menu">
      <ng-icon name="lucideColumns3" aria-hidden="true" />
      Columns
    </button>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-44">
        <hlm-dropdown-menu-label>Show columns</hlm-dropdown-menu-label>
        <button hlmDropdownMenuCheckbox type="button" [checked]="email()" (triggered)="email.set(!email())">
          Email
          <hlm-dropdown-menu-checkbox-indicator />
        </button>
        <button hlmDropdownMenuCheckbox type="button" [checked]="plan()" (triggered)="plan.set(!plan())">
          Plan
          <hlm-dropdown-menu-checkbox-indicator />
        </button>
        <button hlmDropdownMenuCheckbox type="button" [checked]="seats()" (triggered)="seats.set(!seats())">
          Seats
          <hlm-dropdown-menu-checkbox-indicator />
        </button>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class DropdownMenuCheckboxesExample {
  protected readonly email = signal(true);
  protected readonly plan = signal(true);
  protected readonly seats = signal(false);
}
