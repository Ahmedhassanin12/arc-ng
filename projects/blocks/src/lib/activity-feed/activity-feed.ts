import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import {
  ArcSegmented,
  HlmButtonImports,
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
  imports: [ArcSegmented, HlmButtonImports, HlmSkeletonImports, NgIcon],
  providers: [provideIcons({ lucideActivity })],
  host: { class: 'block min-w-0' },
  template: `
    <article
      class="rounded-xl border bg-card p-5 text-card-foreground shadow-card sm:p-6"
      [style.animation]="'arc-rise var(--duration-slow) var(--ease-out) both'"
    >
      <header class="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 class="text-base font-semibold tracking-tight">{{ title() }}</h2>
          @if (description()) {
            <p class="mt-0.5 text-sm text-muted-foreground">{{ description() }}</p>
          }
        </div>
        @if (categories().length > 0) {
          <arc-segmented [options]="categories()" [(value)]="category" label="Activity category" />
        }
      </header>

      @if (loading()) {
        <div class="grid gap-4" aria-busy="true" aria-label="Loading activity feed">
          @for (sk of skeletonIndices(); track sk) {
            <div class="flex items-start gap-3">
              <hlm-skeleton class="size-8 shrink-0 rounded-full" />
              <div class="grid flex-1 gap-1.5">
                <hlm-skeleton class="h-4 w-3/4" />
                <hlm-skeleton class="h-3 w-1/3" />
              </div>
            </div>
          }
        </div>
      } @else {
        <ol class="relative grid gap-1">
          @for (item of filteredItems(); track item.id; let i = $index; let last = $last) {
            <li
              class="relative flex gap-3.5"
              [style.animation]="'arc-rise var(--duration-base) var(--ease-out) both'"
              [style.animation-delay]="rowDelay(i)"
            >
              <!-- Vertical connecting rail -->
              <div class="flex flex-col items-center">
                <span
                  class="grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold"
                  [class]="toneClasses(item.tone)"
                  aria-hidden="true"
                >
                  {{ item.actorInitials }}
                </span>
                @if (!last) {
                  <span class="my-1 w-px flex-1 bg-border" aria-hidden="true"></span>
                }
              </div>

              <button
                type="button"
                (click)="itemSelect.emit(item)"
                class="mb-2 flex min-w-0 flex-1 flex-col gap-1 rounded-lg px-2.5 py-1.5 text-left outline-none transition-colors duration-(--duration-fast) hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-start sm:justify-between"
              >
                <div class="min-w-0">
                  <p class="text-sm text-foreground">
                    <span class="font-semibold">{{ item.actor }}</span>
                    {{ ' ' + item.action }}
                    @if (item.target) {
                      <span class="font-medium text-foreground">{{ ' ' + item.target }}</span>
                    }
                  </p>
                  @if (item.detail) {
                    <p class="mt-0.5 text-xs text-muted-foreground">{{ item.detail }}</p>
                  }
                </div>
                <time class="shrink-0 text-xs text-muted-foreground tabular-nums sm:pt-0.5">
                  {{ item.timestamp }}
                </time>
              </button>
            </li>
          } @empty {
            <li class="flex flex-col items-center justify-center rounded-lg border border-dashed px-4 py-12 text-center">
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
            </li>
          }
        </ol>

        @if (hasMore() && filteredItems().length > 0) {
          <div class="mt-4 flex justify-center border-t pt-4">
            <button hlmBtn variant="outline" size="sm" type="button" (click)="loadMore.emit()">
              Load more activity
            </button>
          </div>
        }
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
    return `${Math.min(index, 8) * 30}ms`;
  }
}
