import { Directive } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: 'ol[hlmBreadcrumbList]',
  exportAs: 'hlmBreadcrumbList',
  host: { 'data-slot': 'breadcrumb-list' },
})
export class HlmBreadcrumbList {
  constructor() {
    classes(() => 'flex min-w-0 flex-wrap items-center gap-1 text-sm text-muted-foreground');
  }
}
