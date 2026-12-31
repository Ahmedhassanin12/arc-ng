import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEllipsis } from '@ng-icons/lucide';
import { classes } from '@arc-ng/ui/utils';

/** Stands for the pages in the middle of a long path. Give it a menu with `[hlmDropdownMenuTrigger]`. */
@Component({
  selector: 'button[hlmBreadcrumbEllipsis]',
  exportAs: 'hlmBreadcrumbEllipsis',
  imports: [NgIcon],
  providers: [provideIcons({ lucideEllipsis })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { type: 'button', 'data-slot': 'breadcrumb-ellipsis', '[attr.aria-label]': 'ariaLabel()' },
  template: `<ng-icon name="lucideEllipsis" aria-hidden="true" class="icon-4" />`,
})
export class HlmBreadcrumbEllipsis {
  /** Accessible name of the button. */
  public readonly ariaLabel = input('Show hidden pages', { alias: 'aria-label' });

  constructor() {
    classes(
      () =>
        'inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm outline-none transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground active:bg-accent aria-expanded:bg-accent aria-expanded:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-11',
    );
  }
}
