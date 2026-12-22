import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui/button';
import { HlmDropdownMenuImports } from '@arc-ng/ui/dropdown-menu';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMoon, lucideSun } from '@ng-icons/lucide';
import { ThemeService, type ThemeMode } from '../theme.service';

/** Light, dark or system theme. */
@Component({
  selector: 'app-theme-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports, NgIcon],
  providers: [provideIcons({ lucideMoon, lucideSun })],
  template: `
    <button hlmBtn variant="ghost" size="icon" type="button" aria-label="Theme" [hlmDropdownMenuTrigger]="menu" align="end">
      <!-- CSS picks the icon, so the prerendered page is right in both themes. -->
      <span class="contents in-[.dark]:hidden"><ng-icon name="lucideSun" aria-hidden="true" /></span>
      <span class="hidden in-[.dark]:contents"><ng-icon name="lucideMoon" aria-hidden="true" /></span>
    </button>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-40">
        <hlm-dropdown-menu-group>
          @for (option of options; track option.mode) {
            <button
              hlmDropdownMenuRadio
              type="button"
              [checked]="theme.mode() === option.mode"
              [keepOpen]="false"
              (triggered)="theme.setMode(option.mode)"
            >
              <hlm-dropdown-menu-radio-indicator />
              {{ option.label }}
            </button>
          }
        </hlm-dropdown-menu-group>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class ThemeMenu {
  protected readonly theme = inject(ThemeService);
  protected readonly options: readonly { readonly mode: ThemeMode; readonly label: string }[] = [
    { mode: 'light', label: 'Light' },
    { mode: 'dark', label: 'Dark' },
    { mode: 'system', label: 'System' },
  ];
}
