import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SITE_CONFIG } from './site.config';
import { ThemeService } from './theme.service';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="mx-auto flex min-h-dvh max-w-[90rem] flex-col px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
      <header class="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-6">
          <a
            routerLink="/"
            class="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span class="grid size-7 shrink-0 place-items-center rounded-lg bg-primary text-sm text-primary-foreground">A</span>
            <span>{{ site.brandName }}</span>
          </a>
          <nav class="flex flex-wrap items-center gap-1 text-sm" aria-label="Main navigation">
            <a
              routerLink="/"
              routerLinkActive="bg-muted text-foreground"
              [routerLinkActiveOptions]="{ exact: true }"
              class="rounded-md px-2.5 py-1.5 font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:px-3"
            >
              Home
            </a>
            <a
              routerLink="/blocks"
              routerLinkActive="bg-muted text-foreground"
              class="rounded-md px-2.5 py-1.5 font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:px-3"
            >
              Blocks
            </a>
            <a
              routerLink="/templates"
              routerLinkActive="bg-muted text-foreground"
              class="rounded-md px-2.5 py-1.5 font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:px-3"
            >
              Templates
            </a>
            <a
              routerLink="/docs"
              routerLinkActive="bg-muted text-foreground"
              class="rounded-md px-2.5 py-1.5 font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:px-3"
            >
              Docs
            </a>
            <a
              routerLink="/primitives"
              routerLinkActive="bg-muted text-foreground"
              class="rounded-md px-2.5 py-1.5 font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:px-3"
            >
              Primitives
            </a>
            <a
              routerLink="/spartan"
              routerLinkActive="bg-muted text-foreground"
              class="rounded-md px-2.5 py-1.5 font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:px-3"
            >
              Spartan
            </a>
          </nav>
        </div>

        <button
          type="button"
          (click)="theme.toggle()"
          class="shrink-0 rounded-lg border bg-card px-3 py-1.5 text-xs font-medium shadow-card outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
        >
          {{ theme.dark() ? 'Light' : 'Dark' }} mode
        </button>
      </header>

      <main class="min-w-0 flex-1">
        <router-outlet />
      </main>

      <footer class="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-border/70 pt-6 text-xs text-muted-foreground">
        <p>{{ site.brandName }} · Built with Angular 22, Tailwind CSS v4, and &#64;spartan-ng/brain.</p>
        <div class="flex flex-wrap items-center gap-4">
          <a routerLink="/blocks" class="outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Blocks</a>
          <a routerLink="/templates" class="outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Templates</a>
          <a routerLink="/docs" class="outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Docs</a>
          <a routerLink="/showcase" class="outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Showcase</a>
        </div>
      </footer>
    </div>
  `,
  host: { class: 'block min-h-dvh bg-background text-foreground transition-colors' },
})
export class App {
  protected readonly theme = inject(ThemeService);
  protected readonly site = SITE_CONFIG;
}
