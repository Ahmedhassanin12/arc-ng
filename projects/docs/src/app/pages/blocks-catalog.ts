import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArcEmptyState } from '@arc-ng/blocks';
import { ArcSegmented, HlmButtonImports, HlmInputImports } from '@arc-ng/ui';
import { REGISTRY_BLOCKS } from '../generated/registry-catalog';

type TierFilter = 'all' | 'free' | 'pro';

@Component({
  selector: 'app-blocks-catalog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ArcEmptyState, ArcSegmented, HlmButtonImports, HlmInputImports],
  template: `
    <header class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Block catalog</h1>
        <p class="mt-1 text-sm text-muted-foreground">
          {{ allBlocks.length }} production dashboard blocks ({{ freeCount }} free MIT, {{ proCount }} Pro).
        </p>
      </div>
      <a hlmBtn variant="outline" size="sm" routerLink="/showcase" class="self-start sm:self-auto">
        View all live on one page
      </a>
    </header>

    <!-- Controls -->
    <div class="mb-6 flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-card">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="relative flex-1 sm:max-w-sm">
          <label for="catalog-search" class="sr-only">Search blocks</label>
          <input
            id="catalog-search"
            hlmInput
            type="search"
            class="w-full"
            placeholder="Search blocks (e.g. table, chart, kanban)..."
            [value]="query()"
            (input)="onSearch($event)"
          />
        </div>
        <arc-segmented [options]="tierOptions" [(value)]="tierFilter" />
      </div>

      <div class="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
        @for (cat of categories; track cat) {
          <button
            type="button"
            (click)="categoryFilter.set(cat)"
            class="rounded-full border px-3 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring"
            [class.bg-primary]="categoryFilter() === cat"
            [class.text-primary-foreground]="categoryFilter() === cat"
            [class.border-primary]="categoryFilter() === cat"
            [class.bg-background]="categoryFilter() !== cat"
            [class.text-muted-foreground]="categoryFilter() !== cat"
            [class.hover:text-foreground]="categoryFilter() !== cat"
          >
            {{ cat === 'all' ? 'All categories' : cat }}
          </button>
        }
      </div>
    </div>

    <!-- Results -->
    @if (filtered().length === 0) {
      <arc-empty-state
        variant="no-results"
        primaryActionLabel="Reset filters"
        (primaryAction)="resetFilters()"
      />
    } @else {
      <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        @for (block of filtered(); track block.name; let i = $index) {
          <a
            [routerLink]="['/blocks', block.name]"
            class="group flex min-w-0 flex-col rounded-xl border bg-card p-5 text-card-foreground shadow-card outline-none transition-[box-shadow,translate] duration-(--duration-base) ease-out hover:-translate-y-0.5 hover:shadow-card-hover focus-visible:ring-2 focus-visible:ring-ring"
            [style.animation]="'arc-rise var(--duration-slow) var(--ease-out) both'"
            [style.animation-delay]="(i % 9) * 40 + 'ms'"
          >
            <div class="flex items-start justify-between gap-2">
              <h2 class="text-base font-semibold text-foreground group-hover:text-primary">
                {{ block.title }}
              </h2>
              <span
                class="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
                [class.bg-success-soft]="block.tier === 'free'"
                [class.text-success]="block.tier === 'free'"
                [class.bg-accent]="block.tier === 'pro'"
                [class.text-accent-foreground]="block.tier === 'pro'"
              >
                {{ block.tier }}
              </span>
            </div>

            <p class="mt-2 flex-1 text-sm text-muted-foreground">{{ block.description }}</p>

            <div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
              <span class="rounded-md bg-muted px-2 py-0.5 font-medium">{{ block.category }}</span>
              <span>{{ block.api.length }} API props · {{ block.dependencies.ui.length }} UI deps</span>
            </div>
          </a>
        }
      </div>
    }
  `,
})
export class BlocksCatalog {
  protected readonly allBlocks = REGISTRY_BLOCKS;
  protected readonly freeCount = REGISTRY_BLOCKS.filter((b) => b.tier === 'free').length;
  protected readonly proCount = REGISTRY_BLOCKS.filter((b) => b.tier === 'pro').length;

  protected readonly tierOptions = [
    { value: 'all' as const, label: 'All' },
    { value: 'free' as const, label: 'Free' },
    { value: 'pro' as const, label: 'Pro' },
  ];

  protected readonly categories = [
    'all',
    ...Array.from(new Set(REGISTRY_BLOCKS.map((b) => b.category))).sort(),
  ];

  protected readonly query = signal('');
  protected readonly tierFilter = signal<TierFilter>('all');
  protected readonly categoryFilter = signal('all');

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const tier = this.tierFilter();
    const cat = this.categoryFilter();
    return this.allBlocks.filter((b) => {
      if (tier !== 'all' && b.tier !== tier) return false;
      if (cat !== 'all' && b.category !== cat) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.title.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
      );
    });
  });

  protected onSearch(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.query.set(target?.value ?? '');
  }

  protected resetFilters(): void {
    this.query.set('');
    this.tierFilter.set('all');
    this.categoryFilter.set('all');
  }
}
