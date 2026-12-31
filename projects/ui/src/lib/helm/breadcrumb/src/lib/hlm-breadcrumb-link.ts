import { Directive } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

/** A page above this one. Use it with `routerLink` or `href`. */
@Directive({
  selector: 'a[hlmBreadcrumbLink]',
  exportAs: 'hlmBreadcrumbLink',
  host: { 'data-slot': 'breadcrumb-link' },
})
export class HlmBreadcrumbLink {
  constructor() {
    classes(
      () =>
        'block truncate rounded-sm px-1 py-0.5 outline-none transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground active:bg-accent focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:py-3',
    );
  }
}
