import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRight } from '@ng-icons/lucide';
import { classes } from '@arc-ng/ui/utils';

/** The arrow between two pages, or your own sign as content. Screen readers skip it. */
@Component({
  selector: 'li[hlmBreadcrumbSeparator]',
  exportAs: 'hlmBreadcrumbSeparator',
  imports: [NgIcon],
  providers: [provideIcons({ lucideChevronRight })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'breadcrumb-separator', role: 'presentation', 'aria-hidden': 'true' },
  template: `<ng-content><ng-icon name="lucideChevronRight" class="icon-4 rtl:rotate-180" /></ng-content>`,
})
export class HlmBreadcrumbSeparator {
  constructor() {
    classes(() => 'inline-flex shrink-0 items-center');
  }
}
