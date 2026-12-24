import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui/button';
import { HlmDropdownMenuImports } from '@arc-ng/ui/dropdown-menu';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMenu } from '@ng-icons/lucide';
import { SITE_CONFIG } from '../site.config';
import { FOOTER_GROUPS, MAIN_LINKS } from './nav-links';
import { SiteSearch } from './site-search';
import { ThemeMenu } from './theme-menu';

/** Header and page of everything except the isolated previews. Routes with `footer` in their data also get the footer. */
@Component({
  selector: 'app-site-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    HlmButtonImports,
    HlmDropdownMenuImports,
    NgIcon,
    SiteSearch,
    ThemeMenu,
  ],
  providers: [provideIcons({ lucideMenu })],
  host: { class: 'flex min-h-dvh flex-col' },
  template: `
    <a
      href="#main"
      class="sr-only rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:start-4 focus:top-3 focus:z-50"
      (click)="skip($event, main)"
      >Skip to content</a
    >

    <header class="sticky top-0 z-40 border-b border-border bg-background">
      <div class="flex h-14 items-center gap-2 px-4 sm:px-6 lg:px-5">
        <a routerLink="/" class="me-4 flex shrink-0 items-center gap-2 rounded-md font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
            <path d="M3.5 19.5a8.5 8.5 0 0 1 17 0" />
            <path d="M12 19.5v0" />
          </svg>
          {{ site.brandName }}
        </a>

        <nav aria-label="Main" class="hidden items-center md:flex">
          @for (link of links; track link.path) {
            <a
              [routerLink]="link.path"
              routerLinkActive="text-foreground"
              ariaCurrentWhenActive="page"
              class="site-nav-link px-2.5 py-2 text-sm font-medium lg:px-3"
              >{{ link.label }}</a
            >
          }
        </nav>

        <div class="ms-auto flex items-center gap-1">
          <app-site-search />
          <a hlmBtn variant="ghost" size="icon" target="_blank" rel="noopener" [href]="site.githubUrl" aria-label="Arc-NG on GitHub, opens in a new tab">
            <svg viewBox="0 0 16 16" class="size-4" fill="currentColor" aria-hidden="true">
              <path
                d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
              />
            </svg>
          </a>
          <app-theme-menu />
          <button hlmBtn variant="ghost" size="icon" type="button" class="md:hidden" aria-label="Menu" [hlmDropdownMenuTrigger]="menu" align="end">
            <ng-icon name="lucideMenu" aria-hidden="true" />
          </button>
          <ng-template #menu>
            <hlm-dropdown-menu class="w-52">
              @for (link of menuLinks; track link.path) {
                <a hlmDropdownMenuItem [routerLink]="link.path">{{ link.label }}</a>
              }
            </hlm-dropdown-menu>
          </ng-template>
        </div>
      </div>
    </header>

    <main #main id="main" tabindex="-1" class="min-w-0 flex-1 outline-none">
      <router-outlet #outlet="outlet" (activate)="hasFooter.set(outlet.activatedRouteData['footer'] === true)" />
    </main>

    @if (hasFooter()) {
      <footer class="border-t border-border">
        <div class="site-container grid gap-10 py-12 sm:grid-cols-[1fr_auto_auto_auto] sm:gap-16">
          <p class="max-w-xs text-sm text-muted-foreground">
            {{ site.brandName }} is a UI library for Angular dashboards. Its components build on
            <a target="_blank" rel="noopener" href="https://www.spartan.ng" class="site-link">Spartan</a> and Tailwind CSS.
          </p>
          @for (group of footer; track group.title) {
            <nav [attr.aria-label]="group.title">
              <h2 class="text-sm font-medium">{{ group.title }}</h2>
              <ul class="mt-3 grid gap-2 text-sm">
                @for (link of group.links; track link.path) {
                  @let target = split(link.path);
                  <li>
                    @if (target.path.endsWith('.txt')) {
                      <a target="_blank" rel="noopener" [href]="target.path" class="site-nav-link">{{ link.label }}</a>
                    } @else {
                      <a [routerLink]="target.path" [fragment]="target.fragment" class="site-nav-link">{{ link.label }}</a>
                    }
                </li>
              }
            </ul>
          </nav>
        }
      </div>
    </footer>
    }
  `,
})
export class SiteLayout {
  protected readonly site = SITE_CONFIG;
  protected readonly links = MAIN_LINKS;
  protected readonly menuLinks = [...MAIN_LINKS, { label: 'Installation', path: '/docs' }, { label: 'Design system', path: '/docs/foundations' }, { label: 'AI docs', path: '/docs/ai' }];
  protected readonly footer = FOOTER_GROUPS;
  protected readonly hasFooter = signal(false);

  /** The page has a base address, so a plain `#main` link would leave the page. */
  protected skip(event: Event, main: HTMLElement): void {
    event.preventDefault();
    main.focus();
  }

  protected split(link: string): { readonly path: string; readonly fragment: string | undefined } {
    const [path, fragment] = link.split('#');
    return { path, fragment };
  }
}
