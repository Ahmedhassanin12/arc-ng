import type { ScrollStrategy } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, DOCUMENT, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, NavigationSkipped, Router, RouterOutlet } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui/button';
import { HlmDialogImports } from '@arc-ng/ui/dialog';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePanelLeft, lucideX } from '@ng-icons/lucide';
import { BrnSheetImports } from '@spartan-ng/brain/sheet';
import { SiteSidebar } from './site-sidebar';

/**
 * Sidebar and page of the library. The sidebar stays in place while pages change,
 * so its filter and scroll position are kept. Smaller screens get the same list in a
 * drawer, opened from a bar that stays under the header.
 */
@Component({
  selector: 'app-docs-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BrnSheetImports, HlmButtonImports, HlmDialogImports, NgIcon, RouterOutlet, SiteSidebar],
  providers: [provideIcons({ lucidePanelLeft, lucideX })],
  host: { class: 'block lg:flex' },
  template: `
    <app-site-sidebar class="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-64 shrink-0 border-e border-border lg:flex" />

    <brn-sheet
      side="left"
      autoFocus="dialog"
      class="sticky top-14 z-30 block border-b border-border bg-background lg:hidden"
      [scrollStrategy]="scrollLock"
      [state]="drawer()"
      (stateChanged)="drawer.set($event)"
    >
      <hlm-dialog-overlay />
      <div class="flex h-12 items-center px-2 sm:px-4">
        <button hlmBtn variant="ghost" size="sm" type="button" class="pointer-coarse:min-h-11" brnSheetTrigger side="left">
          <ng-icon name="lucidePanelLeft" aria-hidden="true" />
          Browse library
        </button>
      </div>
      <div
        *brnSheetContent
        class="flex h-dvh w-72 max-w-[calc(100vw-3rem)] flex-col border-e border-border bg-background shadow-dialog duration-(--duration-base) ease-standard data-closed:animate-out data-closed:slide-out-to-left data-open:animate-in data-open:slide-in-from-left"
        [attr.data-state]="drawer()"
      >
        <div class="flex h-14 shrink-0 items-center justify-between ps-5 pe-3">
          <h2 brnSheetTitle class="font-semibold">Library</h2>
          <button hlmBtn variant="ghost" size="icon" type="button" class="pointer-coarse:size-11" aria-label="Close library" brnSheetClose>
            <ng-icon name="lucideX" aria-hidden="true" />
          </button>
        </div>
        <app-site-sidebar class="flex min-h-0 flex-1 border-t border-border" />
      </div>
    </brn-sheet>

    <div class="min-w-0 flex-1">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <router-outlet />
      </div>
    </div>
  `,
})
export class DocsLayout {
  protected readonly drawer = signal<'open' | 'closed'>('closed');
  private readonly root = inject(DOCUMENT).documentElement;

  /**
   * Holds the page still behind the drawer. The default lock puts the old scroll position
   * back on closing, so a page chosen in the drawer would open partway down.
   */
  protected readonly scrollLock: ScrollStrategy = {
    attach: () => undefined,
    enable: () => {
      this.root.style.overflow = 'hidden';
    },
    disable: () => {
      this.root.style.overflow = '';
    },
  };

  constructor() {
    // Skipped: the link of the page that is already open.
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (event instanceof NavigationEnd || event instanceof NavigationSkipped) this.drawer.set('closed');
      });
  }
}
