import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArcEmptyState } from '@arc-ng/blocks';
import { ArcSegmented, HlmInputGroupImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { BlockPreview } from '../block-preview';
import { ComponentPreview } from '../component-preview';
import type { ItemKind, ItemTier } from '../site-content';
import { SITE_COUNTS, groupItems, itemPath, itemsOf } from '../site-data';
import { TierBadge } from '../shared/tier-badge';

/** Every component or every block, grouped by what it is for. */
@Component({
  selector: 'app-catalog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ArcEmptyState,
    ArcSegmented,
    BlockPreview,
    ComponentPreview,
    HlmInputGroupImports,
    NgIcon,
    RouterLink,
    TierBadge,
  ],
  providers: [provideIcons({ lucideSearch })],
  template: `
    <div class="site-container py-10 lg:py-14">
      <header class="max-w-[68ch]">
        <h1 class="text-figure font-semibold">{{ isComponents() ? 'Components' : 'Blocks' }}</h1>
        <p class="mt-2 text-base/7 text-muted-foreground">
          @if (isComponents()) {
            {{ counts.components }} small pieces for forms, menus and data. All are free, in personal and commercial projects.
          } @else {
            {{ counts.blocks }} finished parts of a dashboard, {{ counts.freeBlocks }} free and {{ counts.proBlocks }} Pro. Pass in
            your data and place them on a page.
          }
        </p>
      </header>

      <div class="mt-8 flex flex-wrap items-center gap-3">
        <hlm-input-group class="w-full sm:w-72">
          <input
            hlmInputGroupInput
            type="search"
            [attr.aria-label]="isComponents() ? 'Filter components' : 'Filter blocks'"
            [placeholder]="isComponents() ? 'Filter components' : 'Filter blocks'"
            [value]="query()"
            (input)="onQuery($event)"
          />
          <hlm-input-group-addon><ng-icon name="lucideSearch" aria-hidden="true" /></hlm-input-group-addon>
        </hlm-input-group>
        @if (!isComponents()) {
          <arc-segmented [options]="tiers" [(value)]="tier" label="Price" />
        }
        <p class="text-sm text-muted-foreground" aria-live="polite">
          @if (filtering()) {
            {{ matches().length }} of {{ all().length }} shown
          }
        </p>
      </div>

      <div class="min-h-dvh">
        @for (group of groups(); track group.category) {
          <section class="mt-10" [attr.aria-label]="group.category">
            <h2 class="text-xl font-semibold">{{ group.category }}</h2>
            <ul
              class="mt-4 rounded-lg border bg-card"
              [class.site-grid-3]="isComponents()"
              [class.site-grid-2]="!isComponents()"
            >
              @for (item of group.items; track item.name) {
                <li class="relative -me-px -mb-px flex min-w-0 flex-col border-e border-b"
                  [class.site-wide-row]="!isComponents()">
                  @if (isComponents()) {
                    <div class="flex h-52 items-center-safe justify-center overflow-hidden border-b bg-background p-6" inert aria-hidden="true">
                      @defer (on viewport; hydrate on viewport) {
                        <app-component-preview [name]="item.name" />
                      } @placeholder {
                        <span></span>
                      }
                    </div>
                  } @else {
                    <div class="site-thumb h-64 shrink-0 border-b bg-background xl:h-80" inert aria-hidden="true">
                      @defer (on viewport; hydrate on viewport) {
                        <div class="p-6"><app-block-preview [slug]="item.name" /></div>
                      } @placeholder {
                        <span></span>
                      }
                    </div>
                  }
                  <div class="p-4">
                    <h3 class="flex items-center gap-2 text-sm font-medium">
                      <!-- The whole cell opens the page. -->
                      <a
                        [routerLink]="path(item)"
                        class="outline-none after:absolute after:inset-0 hover:underline hover:underline-offset-4 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                        >{{ item.title }}</a
                      >
                      @if (!isComponents()) {
                        <app-tier-badge [tier]="item.tier" />
                      }
                    </h3>
                    <p class="mt-1 text-sm/6 text-muted-foreground">{{ item.summary }}</p>
                  </div>
                </li>
              }
            </ul>
          </section>
        } @empty {
          <arc-empty-state
            class="mt-10 block"
            variant="no-results"
            title="Nothing matches"
            description="Try a simpler word, or show everything again."
            primaryActionLabel="Clear filters"
            (primaryAction)="clear()"
          />
        }
      </div>
    </div>
  `,
})
export class Catalog {
  /** Whether to list components or blocks. */
  readonly kind = input.required<ItemKind>();

  protected readonly counts = SITE_COUNTS;
  protected readonly path = itemPath;
  protected readonly tiers = [
    { value: 'all' as const, label: 'All' },
    { value: 'free' as const, label: 'Free' },
    { value: 'pro' as const, label: 'Pro' },
  ];
  protected readonly isComponents = computed(() => this.kind() === 'component');
  protected readonly all = computed(() => itemsOf(this.kind()));
  protected readonly query = linkedSignal({ source: this.kind, computation: () => '' });
  protected readonly tier = signal<'all' | ItemTier>('all');
  protected readonly filtering = computed(() => this.query().trim() !== '' || (!this.isComponents() && this.tier() !== 'all'));
  protected readonly matches = computed(() => {
    const words = this.query().toLowerCase().split(/\s+/).filter(Boolean);
    const tier = this.isComponents() ? 'all' : this.tier();
    return this.all().filter((item) => {
      const text = `${item.title} ${item.name} ${item.category} ${item.summary}`.toLowerCase();
      return (tier === 'all' || item.tier === tier) && words.every((word) => text.includes(word));
    });
  });
  protected readonly groups = computed(() => groupItems(this.matches()));

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected clear(): void {
    this.query.set('');
    this.tier.set('all');
  }
}
