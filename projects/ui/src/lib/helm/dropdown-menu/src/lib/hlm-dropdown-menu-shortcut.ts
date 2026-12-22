import { Directive } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmDropdownMenuShortcut],hlm-dropdown-menu-shortcut',
  exportAs: 'hlmDropdownMenuShortcut',
  host: { 'data-slot': 'dropdown-menu-shortcut' },
})
export class HlmDropdownMenuShortcut {
  constructor() {
    classes(
      () =>
        'text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground ms-auto ps-4 text-xs',
    );
  }
}
