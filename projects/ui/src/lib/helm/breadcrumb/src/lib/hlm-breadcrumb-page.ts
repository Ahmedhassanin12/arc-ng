import { Directive } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

/** The page you are on. It is text, because a link to the same page does nothing. */
@Directive({
  selector: '[hlmBreadcrumbPage]',
  exportAs: 'hlmBreadcrumbPage',
  host: { 'data-slot': 'breadcrumb-page', 'aria-current': 'page' },
})
export class HlmBreadcrumbPage {
  constructor() {
    classes(() => 'block truncate px-1 py-0.5 font-medium text-foreground');
  }
}
