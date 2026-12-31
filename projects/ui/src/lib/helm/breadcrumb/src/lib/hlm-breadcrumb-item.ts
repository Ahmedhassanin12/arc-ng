import { Directive } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: 'li[hlmBreadcrumbItem]',
  exportAs: 'hlmBreadcrumbItem',
  host: { 'data-slot': 'breadcrumb-item' },
})
export class HlmBreadcrumbItem {
  constructor() {
    classes(() => 'inline-flex max-w-full min-w-0 items-center');
  }
}
