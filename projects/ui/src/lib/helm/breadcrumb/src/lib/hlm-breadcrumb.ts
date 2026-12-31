import { Directive, input } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

/** The path from the start of the site to the page you are on. */
@Directive({
  selector: 'nav[hlmBreadcrumb]',
  exportAs: 'hlmBreadcrumb',
  host: { 'data-slot': 'breadcrumb', '[attr.aria-label]': 'ariaLabel()' },
})
export class HlmBreadcrumb {
  /** Accessible name of the navigation. */
  public readonly ariaLabel = input('Breadcrumb', { alias: 'aria-label' });

  constructor() {
    classes(() => 'block min-w-0');
  }
}
