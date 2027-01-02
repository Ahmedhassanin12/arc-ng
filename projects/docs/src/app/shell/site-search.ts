import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, PLATFORM_ID, inject, signal } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { SearchPalette } from './search-palette';

/** Search button and palette. Opens with ⌘K or Ctrl+K from anywhere on the site. */
@Component({
  selector: 'app-site-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon, SearchPalette],
  providers: [provideIcons({ lucideSearch })],
  template: `
    <button
      type="button"
      hlmBtn
      variant="outline"
      class="w-9 px-0 text-muted-foreground lg:w-40 lg:justify-start xl:w-56 lg:px-3"
      aria-keyshortcuts="Meta+K Control+K"
      (click)="open.set(true)"
    >
      <ng-icon name="lucideSearch" aria-hidden="true" />
      <span class="sr-only lg:hidden">Search</span>
      <span class="hidden flex-1 text-start font-normal lg:inline">Search</span>
      <kbd class="hidden font-sans text-xs lg:inline" aria-hidden="true">{{ shortcut }}</kbd>
    </button>

    @defer (when open(); prefetch on idle) {
      <app-search-palette [(open)]="open" />
    }
  `,
})
export class SiteSearch {
  private readonly document = inject(DOCUMENT);
  protected readonly open = signal(false);
  protected readonly shortcut = /Mac|iPhone|iPad/.test(this.document.defaultView?.navigator?.userAgent ?? '') ? '⌘K' : 'Ctrl K';

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const onKeydown = (event: KeyboardEvent): void => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      // The live top bar demo listens for the same keys. The site's own search wins.
      event.stopImmediatePropagation();
      this.open.update((open) => !open);
    };
    this.document.addEventListener('keydown', onKeydown, { capture: true });
    inject(DestroyRef).onDestroy(() => this.document.removeEventListener('keydown', onKeydown, { capture: true }));
  }
}
