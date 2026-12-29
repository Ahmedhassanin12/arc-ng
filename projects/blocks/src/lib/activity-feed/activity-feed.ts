import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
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
import {
  lucideActivity,
  lucideCircleAlert,
  lucideCircleCheck,
  lucideTriangleAlert,
} from '@ng-icons/lucide';

export type ActivityTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

export interface ActivityItem {
  /** Stable unique event id. */
  readonly id: string;
  /** Name of the actor performing the event. */
  readonly actor: string;
  /** 1–2 letter initials shown in the avatar marker. */
  readonly actorInitials: string;
  /** Optional address of a photo. The initials show until it has loaded, and when it is missing. */
  readonly actorPhoto?: string;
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
  /** Adds a status icon to the avatar for `success`, `warning` and `danger`. */
  readonly tone?: ActivityTone;
}

/** The texts without an input of their own. Pass the ones you want to change to `labels`. */
export interface ActivityLabels {
  /** Name of the filter, for screen readers. */
  readonly filter: string;
  /** Button below the list. */
  readonly loadMore: string;
  /** Heading when the chosen category has no events. */
  readonly noMatchTitle: string;
  /** Line below that heading. */
  readonly noMatchDescription: string;
  /** Read out while `loading`. */
  readonly loading: string;
}

const LABELS: ActivityLabels = {
  filter: 'Activity category',
  loadMore: 'Load more activity',
  noMatchTitle: 'No events in this category',
  noMatchDescription: 'Choose another category to see more.',
  loading: 'Loading activity feed',
};

/**
 * Block: Recent Activity Feed (free)
 * Chronological workspace event timeline with optional category filter,
 * status icons, skeleton loading, and empty state. Filtering never changes the card's height.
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
    NgTemplateOutlet,
  ],
  providers: [
    provideIcons({ lucideActivity, lucideCircleAlert, lucideCircleCheck, lucideTriangleAlert }),
  ],
  host: { class: '@container block min-w-0' },
  template: `
    <article hlmCard class="gap-4 py-4 @sm:py-5">
      <header hlmCardHeader class="flex flex-wrap items-start justify-between gap-4 px-4 @sm:px-5">
        <div class="min-w-0">
          <h2 hlmCardTitle class="text-sm font-semibold">{{ title() }}</h2>
          @if (description()) {
            <p hlmCardDescription class="mt-0.5">{{ description() }}</p>
          }
        </div>
        @if (categories().length > 0) {
          <arc-segmented
            [options]="categories()"
            [value]="category()"
            (valueChange)="setCategory($event ?? 'all')"
            [label]="text().filter"
          />
        }
      </header>

      <div #list hlmCardContent class="px-4 @sm:px-5" [style.min-height.px]="keptHeight()">
        @if (loading()) {
          <div class="grid gap-4" role="status" aria-busy="true" [attr.aria-label]="text().loading">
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
            @for (item of filteredItems(); track item.id; let last = $last) {
              <li class="flex gap-3.5">
                <!-- Avatar marker and connecting rail -->
                <div class="flex flex-col items-center" aria-hidden="true">
                  <span class="relative">
                    <hlm-avatar>
                      @if (item.actorPhoto) {
                        <img hlmAvatarImage [src]="item.actorPhoto" alt="" />
                      }
                      <span hlmAvatarFallback class="text-xs font-medium">{{
                        item.actorInitials
                      }}</span>
                    </hlm-avatar>
                    @if (toneIcon(item.tone); as icon) {
                      <span
                        class="absolute -end-1 -bottom-1 grid size-4 place-items-center rounded-full bg-card"
                        [attr.data-tone]="item.tone"
                      >
                        <ng-icon [name]="icon.name" class="icon-3.5" [class]="icon.color" />
                      </span>
                    }
                  </span>
                  @if (!last) {
                    <hlm-separator
                      orientation="vertical"
                      class="my-1 flex-1 data-vertical:self-center"
                    />
                  }
                </div>

                <ng-template #event>
                  <span class="min-w-0">
                    <span class="block text-sm text-foreground">
                      <span class="font-semibold">{{ item.actor }}</span>
                      {{ ' ' + item.action }}
                      @if (item.target) {
                        <span class="font-medium">{{ ' ' + item.target }}</span>
                      }
                    </span>
                    @if (item.detail) {
                      <span class="mt-0.5 block text-sm text-muted-foreground">{{
                        item.detail
                      }}</span>
                    }
                  </span>
                  <span class="shrink-0 text-xs text-muted-foreground tabular-nums @sm:pt-0.5">
                    {{ item.timestamp }}
                  </span>
                </ng-template>
                @if (clickableItems()) {
                  <button
                    type="button"
                    (click)="itemSelect.emit(item)"
                    class="cursor-pointer mb-2 flex min-w-0 flex-1 flex-col gap-1 rounded-md px-2 py-1.5 text-start outline-none transition-colors duration-(--duration-fast) hover:bg-hover active:bg-accent focus-visible:ring-2 focus-visible:ring-ring @sm:flex-row @sm:items-start @sm:justify-between"
                  >
                    <ng-container [ngTemplateOutlet]="event" />
                  </button>
                } @else {
                  <div
                    class="mb-2 flex min-w-0 flex-1 flex-col gap-1 px-2 py-1.5 @sm:flex-row @sm:items-start @sm:justify-between"
                  >
                    <ng-container [ngTemplateOutlet]="event" />
                  </div>
                }
              </li>
            }
          </ol>
        } @else {
          <div
            class="flex flex-col items-center justify-center rounded-lg border border-border border-dashed px-4 py-12 text-center"
          >
            <span class="text-muted-foreground" aria-hidden="true">
              <ng-icon name="lucideActivity" class="icon-5" />
            </span>
            @if (items().length === 0) {
              <p class="mt-3 text-sm font-semibold text-foreground">{{ emptyTitle() }}</p>
              <p class="mt-1 text-sm text-muted-foreground">{{ emptyDescription() }}</p>
            } @else {
              <p class="mt-3 text-sm font-semibold text-foreground">{{ text().noMatchTitle }}</p>
              <p class="mt-1 text-sm text-muted-foreground">{{ text().noMatchDescription }}</p>
            }
          </div>
        }
      </div>

      @if (hasMore() && !loading() && items().length > 0) {
        <footer hlmCardFooter class="justify-center border-t border-border px-4 pt-4 @sm:px-5 @sm:pt-5">
          <button hlmBtn variant="outline" size="sm" type="button" (click)="loadMore.emit()">
            {{ text().loadMore }}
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
  /** Events are buttons that emit `itemSelect`. Set it to `false` when they do not open anything. */
  readonly clickableItems = input(true, { transform: booleanAttribute });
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
  /** Your own words for the other texts, for example in another language. */
  readonly labels = input<Partial<ActivityLabels>>({});

  /** Active category filter (two-way bindable). */
  readonly category = model('all');

  /** Emitted when a user clicks an activity item. */
  readonly itemSelect = output<ActivityItem>();
  /** Emitted when the user clicks "Load more activity". */
  readonly loadMore = output<void>();

  private readonly list = viewChild<ElementRef<HTMLElement>>('list');
  /** Height of the unfiltered list, kept while a filter is on so the page below stays still. */
  protected readonly keptHeight = signal<number | null>(null);

  protected readonly text = computed<ActivityLabels>(() => ({ ...LABELS, ...this.labels() }));

  protected readonly filteredItems = computed(() => {
    const cat = this.category();
    if (!cat || cat === 'all') return this.items();
    return this.items().filter((item) => item.category === cat);
  });

  protected readonly skeletonIndices = computed(() =>
    Array.from({ length: Math.max(1, this.skeletonItems()) }, (_, i) => i),
  );

  protected setCategory(category: string): void {
    if (category === 'all') this.keptHeight.set(null);
    else if (this.keptHeight() === null) {
      this.keptHeight.set(this.list()?.nativeElement.offsetHeight ?? null);
    }
    this.category.set(category);
  }

  protected toneIcon(tone?: ActivityTone): { name: string; color: string } | null {
    switch (tone) {
      case 'success':
        return { name: 'lucideCircleCheck', color: 'icon-success' };
      case 'warning':
        return { name: 'lucideTriangleAlert', color: 'icon-warning' };
      case 'danger':
        return { name: 'lucideCircleAlert', color: 'icon-danger' };
      default:
        return null;
    }
  }
}
