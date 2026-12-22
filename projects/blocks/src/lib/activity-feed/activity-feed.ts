import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import {
  ArcSegmented,
  HlmAvatarImports,
  HlmButtonImports,
  HlmCardImports,
  HlmSeparatorImports,
  HlmSkeletonImports,
  type SegmentOption,
} from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideActivity } from '@ng-icons/lucide';

export type ActivityTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

export interface ActivityItem {
  /** Stable unique event id. */
  readonly id: string;
  /** Name of the actor performing the event. */
  readonly actor: string;
  /** 1–2 letter initials shown in the avatar marker. */
  readonly actorInitials: string;
  /** Verb phrase describing what happened (e.g. `'upgraded'`, `'deployed'`). */
  readonly action: string;
  /** Optional subject or entity affected (e.g. `'Northstar Labs'`, `'v2.4.0'`). */
  readonly target?: string;
  /** Optional supporting detail snippet. */
  readonly detail?: string;
  /** Formatted timestamp or relative time (e.g. `'4m ago'`). */
  readonly timestamp: string;
  /** Category key matched against the segmented filter. */
  readonly category: string;
  /** Semantic token tone for the avatar badge. */
  readonly tone?: ActivityTone;
}

/**
 * Block: Recent Activity Feed (free)
 * Chronological workspace event timeline with optional category filter,
 * tone-coded avatar markers, staggered entrance, skeleton loading, and empty state.
 *
 * @example
 * <arc-activity-feed
 *   title="Recent activity"
 *   [items]="events()"
 *   [categories]="categories"
 *   [(category)]="activeCategory"
 *   [hasMore]="hasMore()"
 *   (loadMore)="loadMoreEvents()" />
 */
@Component({
  selector: 'arc-activity-feed',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ArcSegmented,
    HlmAvatarImports,
    HlmButtonImports,
    HlmCardImports,
    HlmSeparatorImports,
    HlmSkeletonImports,
    NgIcon,
  ],
  providers: [provideIcons({ lucideActivity })],
  host: { class: 'block min-w-0' },
  template: `
    <article
      hlmCard
      class="gap-5 py-5 shadow-card sm:py-6"
      [style.animation]="'arc-rise var(--duration-slow) var(--ease-out) both'"
    >
      <header hlmCardHeader class="flex flex-wrap items-start justify-between gap-4 px-5 sm:px-6">
        <div class="min-w-0">
          <h2 hlmCardTitle class="font-semibold tracking-tight">{{ title() }}</h2>
          @if (description()) {
            <p hlmCardDescription class="mt-0.5">{{ description() }}</p>
          }
        </div>
        @if (categories().length > 0) {
          <arc-segmented [options]="categories()" [(value)]="category" label="Activity category" />
        }
      </header>

      <div hlmCardContent class="px-5 sm:px-6">
        @if (loading()) {
          <div class="grid gap-4" role="status" aria-busy="true" aria-label="Loading activity feed">
            @for (sk of skeletonIndices(); track sk) {
              <div class="flex items-start gap-3.5">
                <hlm-skeleton class="size-8 shrink-0 rounded-full" />
                <div class="grid flex-1 gap-1.5">
                  <hlm-skeleton class="h-4 w-3/4" />
                  <hlm-skeleton class="h-3 w-1/3" />
                </div>
              </div>
            }
          </div>
        } @else if (filteredItems().length > 0) {
          <ol class="grid gap-1">
            @for (item of filteredItems(); track item.id; let i = $index; let last = $last) {
              <li
                class="flex gap-3.5"
                [style.animation]="'arc-rise var(--duration-base) var(--ease-out) both'"
                [style.animation-delay]="rowDelay(i)"
              >
                <!-- Avatar marker and connecting rail -->
                <div class="flex flex-col items-center" aria-hidden="true">
                  <hlm-avatar>
                    <span
                      hlmAvatarFallback
                      class="text-xs font-semibold"
                      [class]="toneClasses(item.tone)"
                    >{{ item.actorInitials }}</span>
                  </hlm-avatar>
                  @if (!last) {
                    <hlm-separator
                      orientation="vertical"
                      class="my-1 flex-1 data-vertical:self-center"
                    />
                  }
                </div>

                <button
                  type="button"
                  (click)="itemSelect.emit(item)"
                  class="mb-2 flex min-w-0 flex-1 flex-col gap-1 rounded-lg px-2.5 py-1.5 text-left outline-none transition-colors duration-(--duration-fast) hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-start sm:justify-between"
                >
                  <span class="min-w-0">
                    <span class="block text-sm text-foreground">
                      <span class="font-semibold">{{ item.actor }}</span>
                      {{ ' ' + item.action }}
                      @if (item.target) {
                        <span class="font-medium">{{ ' ' + item.target }}</span>
                      }
                    </span>
                    @if (item.detail) {
                      <span class="mt-0.5 block text-xs text-muted-foreground">{{ item.detail }}</span>
                    }
                  </span>
                  <span class="shrink-0 text-xs text-muted-foreground tabular-nums sm:pt-0.5">
                    {{ item.timestamp }}
                  </span>
                </button>
              </li>
            }
          </ol>
        } @else {
          <div class="flex flex-col items-center justify-center rounded-lg border border-dashed px-4 py-12 text-center">
            <span
              class="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground"
              aria-hidden="true"
            >
              <ng-icon name="lucideActivity" class="size-5" />
            </span>
            @if (items().length === 0) {
              <p class="mt-3 text-sm font-semibold text-foreground">{{ emptyTitle() }}</p>
              <p class="mt-1 text-sm text-muted-foreground">{{ emptyDescription() }}</p>
            } @else {
              <p class="mt-3 text-sm font-semibold text-foreground">No events in this category</p>
              <p class="mt-1 text-sm text-muted-foreground">Try switching to another filter above.</p>
            }
          </div>
        }
      </div>

      @if (hasMore() && !loading() && items().length > 0) {
        <footer hlmCardFooter class="justify-center border-t px-5 pt-5 sm:px-6">
          <button hlmBtn variant="outline" size="sm" type="button" (click)="loadMore.emit()">
            Load more activity
          </button>
        </footer>
      }
    </article>
  `,
})
export class ArcActivityFeed {
  /** Card title. */
  readonly title = input('Recent activity');
  /** Optional supporting description. */
  readonly description = input<string>();
  /** Ordered event list (newest first). */
  readonly items = input.required<readonly ActivityItem[]>();
  /** Optional category filter options (`'all'` shows every item). */
  readonly categories = input<SegmentOption<string>[]>([]);
  /** Shows the "Load more activity" button when `true`. */
  readonly hasMore = input(false);
  /** Displays skeleton loading items when `true`. */
  readonly loading = input(false);
  /** Number of skeleton items rendered while loading. */
  readonly skeletonItems = input(5);
  /** Heading shown when `items` is empty. */
  readonly emptyTitle = input('No activity yet');
  /** Supporting message shown when `items` is empty. */
  readonly emptyDescription = input('Team events will show up here as they happen.');

  /** Active category filter (two-way bindable). */
  readonly category = model('all');

  /** Emitted when a user clicks an activity item. */
  readonly itemSelect = output<ActivityItem>();
  /** Emitted when the user clicks "Load more activity". */
  readonly loadMore = output<void>();

  protected readonly filteredItems = computed(() => {
    const cat = this.category();
    if (!cat || cat === 'all') return this.items();
    return this.items().filter((item) => item.category === cat);
  });

  protected readonly skeletonIndices = computed(() =>
    Array.from({ length: Math.max(1, this.skeletonItems()) }, (_, i) => i),
  );

  protected toneClasses(tone?: ActivityTone): string {
    switch (tone) {
      case 'success':
        return 'bg-success-soft text-success';
      case 'warning':
        return 'bg-warning-soft text-warning';
      case 'danger':
        return 'bg-danger-soft text-danger';
      case 'primary':
        return 'bg-accent text-accent-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  }

  protected rowDelay(index: number): string {
    return `${Math.min(index, 8) * 60}ms`;
  }
}
