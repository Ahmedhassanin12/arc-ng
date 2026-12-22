import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports, HlmTabsImports } from '@arc-ng/ui';
import { BlockPreview } from '../block-preview';
import { REGISTRY_BLOCKS } from '../generated/registry-catalog';
import { SITE_CONFIG } from '../site.config';
import { ThemeService } from '../theme.service';

@Component({
  selector: 'app-block-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BlockPreview, HlmButtonImports, HlmTabsImports],
  template: `
    @if (block(); as b) {
      <div class="flex flex-col gap-8 pb-12">
        <!-- Breadcrumb & heading -->
        <header class="flex flex-col gap-4">
          <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs text-muted-foreground">
            <a routerLink="/blocks" class="outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
              Blocks
            </a>
            <span aria-hidden="true">/</span>
            <span class="font-medium text-foreground">{{ b.title }}</span>
          </nav>

          <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">{{ b.title }}</h1>
                <span
                  class="rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
                  [class.bg-success-soft]="b.tier === 'free'"
                  [class.text-success]="b.tier === 'free'"
                  [class.bg-accent]="b.tier === 'pro'"
                  [class.text-accent-foreground]="b.tier === 'pro'"
                >
                  {{ b.tier }}
                </span>
                <span class="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {{ b.category }}
                </span>
              </div>
              <p class="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
                {{ b.description }}
              </p>
            </div>

            <div class="flex shrink-0 flex-wrap items-center gap-2 rounded-lg border bg-card px-3 py-2 shadow-card">
              <code class="text-xs font-medium text-foreground sm:text-sm">npx arc-ng add {{ b.name }}</code>
              <button
                hlmBtn
                type="button"
                variant="secondary"
                size="xs"
                (click)="copy('install', 'npx arc-ng add ' + b.name)"
              >
                {{ copiedKey() === 'install' ? 'Copied' : 'Copy' }}
              </button>
            </div>
          </div>
        </header>

        <!-- Preview / Code Tabs -->
        <hlm-tabs tab="preview" class="w-full min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <hlm-tabs-list aria-label="Block view">
              <button hlmTabsTrigger="preview" type="button">Preview</button>
              <button hlmTabsTrigger="code" type="button">Code</button>
            </hlm-tabs-list>

            <div class="flex flex-wrap items-center gap-2">
              <div class="inline-flex rounded-lg border bg-card p-0.5" role="group" aria-label="Preview viewport">
                <button
                  type="button"
                  (click)="viewport.set('desktop')"
                  class="rounded-md px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  [class.bg-muted]="viewport() === 'desktop'"
                  [class.text-foreground]="viewport() === 'desktop'"
                  [class.text-muted-foreground]="viewport() !== 'desktop'"
                >
                  Desktop
                </button>
                <button
                  type="button"
                  (click)="viewport.set('mobile')"
                  class="rounded-md px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  [class.bg-muted]="viewport() === 'mobile'"
                  [class.text-foreground]="viewport() === 'mobile'"
                  [class.text-muted-foreground]="viewport() !== 'mobile'"
                >
                  Mobile 390px
                </button>
              </div>
              <button
                hlmBtn
                type="button"
                variant="outline"
                size="xs"
                (click)="theme.toggle()"
              >
                {{ theme.dark() ? 'Light' : 'Dark' }} preview
              </button>
            </div>
          </div>

          <div hlmTabsContent="preview" class="mt-3 min-w-0">
            <div class="rounded-2xl border bg-muted/40 p-4 sm:p-6">
              <div
                class="min-w-0 transition-[max-width] duration-(--duration-base) ease-out"
                [class.mx-auto]="viewport() === 'mobile'"
                [class.max-w-[390px]]="viewport() === 'mobile'"
                [class.rounded-xl]="viewport() === 'mobile'"
                [class.border]="viewport() === 'mobile'"
                [class.bg-background]="viewport() === 'mobile'"
                [class.p-3]="viewport() === 'mobile'"
                [class.shadow-card]="viewport() === 'mobile'"
              >
                <app-block-preview [slug]="b.name" />
              </div>
            </div>
            @if (b.tier === 'pro') {
              <p class="mt-2 text-xs text-muted-foreground">
                This is a simplified demo. The Pro block includes everything in the description above.
              </p>
            }
          </div>

          <div hlmTabsContent="code" class="mt-3 min-w-0">
            @if (b.tier === 'free' && b.code !== null) {
              <div class="overflow-hidden rounded-xl border bg-card shadow-card">
                <div class="flex items-center justify-between gap-2 border-b bg-muted/50 px-4 py-2.5">
                  <span class="text-xs font-medium text-muted-foreground">{{ b.name }}.ts (MIT / Free)</span>
                  <button
                    hlmBtn
                    type="button"
                    variant="outline"
                    size="xs"
                    (click)="copy('source', b.code)"
                  >
                    {{ copiedKey() === 'source' ? 'Copied' : 'Copy source' }}
                  </button>
                </div>
                <pre class="max-h-128 overflow-auto p-4 text-xs leading-relaxed text-foreground"><code>{{ b.code }}</code></pre>
              </div>
            } @else {
              <div class="overflow-hidden rounded-xl border bg-card shadow-card">
                <div class="flex items-center justify-between gap-2 border-b bg-muted/50 px-4 py-2.5">
                  <span class="text-xs font-medium text-muted-foreground">{{ b.name }}.ts (Pro)</span>
                  <span class="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                    License required
                  </span>
                </div>
                <div class="relative min-h-72 p-6">
                  <!-- Purely synthetic placeholder bars — zero real Pro source code exists in the page or bundle -->
                  <div class="flex flex-col gap-3 opacity-35 select-none" aria-hidden="true">
                    <div class="h-3 w-48 rounded bg-muted"></div>
                    <div class="h-3 w-72 rounded bg-muted"></div>
                    <div class="h-3 w-64 rounded bg-muted"></div>
                    <div class="mt-2 h-3 w-56 rounded bg-muted"></div>
                    <div class="h-3 w-80 rounded bg-muted"></div>
                    <div class="h-3 w-44 rounded bg-muted"></div>
                    <div class="mt-2 h-3 w-68 rounded bg-muted"></div>
                    <div class="h-3 w-52 rounded bg-muted"></div>
                    <div class="h-3 w-60 rounded bg-muted"></div>
                  </div>
                  <div class="absolute inset-0 grid place-items-center bg-background/60 p-4">
                    <div class="max-w-md rounded-xl border bg-card p-6 text-center text-card-foreground shadow-card-hover">
                      <h2 class="text-base font-semibold">Unlock {{ b.title }} with Arc-NG Pro</h2>
                      <p class="mt-1.5 text-sm text-muted-foreground">
                        Source code for Pro blocks is delivered privately after license verification
                        via <code class="rounded bg-muted px-1 py-0.5 text-xs">npx arc-ng add {{ b.name }}</code>.
                      </p>
                      <div class="mt-5 flex flex-wrap items-center justify-center gap-2">
                        <a
                          hlmBtn
                          size="sm"
                          [href]="site.checkoutUrls.personal"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Personal — &#36;{{ site.pricing.personal }}
                        </a>
                        <a
                          hlmBtn
                          size="sm"
                          variant="outline"
                          [href]="site.checkoutUrls.team"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Team — &#36;{{ site.pricing.team }}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            }
          </div>
        </hlm-tabs>

        <!-- Example usage -->
        @if (b.example) {
          <section class="min-w-0">
            <div class="mb-2 flex items-center justify-between gap-2">
              <h2 class="text-lg font-semibold tracking-tight">Usage example</h2>
              <button
                hlmBtn
                type="button"
                variant="outline"
                size="xs"
                (click)="copy('example', b.example)"
              >
                {{ copiedKey() === 'example' ? 'Copied' : 'Copy' }}
              </button>
            </div>
            <pre class="overflow-x-auto rounded-xl border bg-card p-4 text-xs leading-relaxed text-foreground shadow-card"><code>{{ b.example }}</code></pre>
          </section>
        }

        <!-- API table -->
        <section class="min-w-0">
          <h2 class="mb-3 text-lg font-semibold tracking-tight">API reference</h2>
          @if (b.api.length === 0) {
            <p class="text-sm text-muted-foreground">No public inputs or outputs documented.</p>
          } @else {
            <div class="overflow-x-auto rounded-xl border bg-card shadow-card">
              <table class="w-full min-w-160 border-collapse text-left text-sm">
                <thead class="border-b bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th class="px-4 py-3 font-medium">Name</th>
                    <th class="px-4 py-3 font-medium">Kind</th>
                    <th class="px-4 py-3 font-medium">Type</th>
                    <th class="px-4 py-3 font-medium">Default</th>
                    <th class="px-4 py-3 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border">
                  @for (member of b.api; track member.name) {
                    <tr>
                      <td class="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                        {{ member.name }}
                        @if (member.required) {
                          <span class="ms-1 text-danger" title="Required">*</span>
                        }
                      </td>
                      <td class="px-4 py-3">
                        <span class="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                          {{ member.kind }}
                        </span>
                      </td>
                      <td class="px-4 py-3 font-mono text-xs text-muted-foreground">{{ member.type }}</td>
                      <td class="px-4 py-3 font-mono text-xs text-muted-foreground">
                        {{ member.defaultValue ?? '—' }}
                      </td>
                      <td class="px-4 py-3 text-xs text-muted-foreground">{{ member.description }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>

        <!-- Dependencies -->
        @if (b.dependencies.ui.length > 0 || b.dependencies.npm.length > 0) {
          <section class="flex flex-wrap gap-6 rounded-xl border bg-card p-5 shadow-card">
            @if (b.dependencies.ui.length > 0) {
              <div>
                <h2 class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">UI dependencies</h2>
                <div class="mt-2 flex flex-wrap gap-1.5">
                  @for (dep of b.dependencies.ui; track dep) {
                    <span class="rounded-md bg-muted px-2 py-0.5 font-mono text-xs text-foreground">{{ dep }}</span>
                  }
                </div>
              </div>
            }
            @if (b.dependencies.npm.length > 0) {
              <div>
                <h2 class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">npm dependencies</h2>
                <div class="mt-2 flex flex-wrap gap-1.5">
                  @for (dep of b.dependencies.npm; track dep) {
                    <span class="rounded-md bg-muted px-2 py-0.5 font-mono text-xs text-foreground">{{ dep }}</span>
                  }
                </div>
              </div>
            }
          </section>
        }
      </div>
    } @else {
      <section class="rounded-xl border bg-card p-10 text-center shadow-card">
        <h1 class="text-xl font-semibold">Block not found</h1>
        <p class="mt-2 text-sm text-muted-foreground">
          No block matches <code class="rounded bg-muted px-1.5 py-0.5">{{ slug() }}</code>.
        </p>
        <a hlmBtn routerLink="/blocks" class="mt-6">Back to catalog</a>
      </section>
    }
  `,
})
export class BlockDetail {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly theme = inject(ThemeService);
  protected readonly site = SITE_CONFIG;

  /** Route slug parameter bound by Angular Router. */
  readonly slug = input.required<string>();

  protected readonly block = computed(() =>
    REGISTRY_BLOCKS.find((item) => item.name === this.slug()),
  );

  protected readonly viewport = signal<'desktop' | 'mobile'>('desktop');
  protected readonly copiedKey = signal('');

  protected copy(key: string, text: string): void {
    if (!this.isBrowser) return;
    navigator.clipboard?.writeText(text).catch(() => undefined);
    this.copiedKey.set(key);
    setTimeout(() => {
      if (this.copiedKey() === key) this.copiedKey.set('');
    }, 1800);
  }
}
