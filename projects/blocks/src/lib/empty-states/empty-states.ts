import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { HlmButtonImports, HlmSkeletonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideInbox,
  lucideLock,
  lucideSearchX,
  lucideSparkles,
  lucideTriangleAlert,
  lucideWifiOff,
} from '@ng-icons/lucide';

export type EmptyStateVariant =
  | 'no-data'
  | 'no-results'
  | 'error'
  | 'no-access'
  | 'offline'
  | 'coming-soon';

interface VariantPreset {
  readonly icon: string;
  readonly title: string;
  readonly description: string;
  readonly toneClass: string;
}

const PRESETS: Readonly<Record<EmptyStateVariant, VariantPreset>> = {
  'no-data': {
    icon: 'lucideInbox',
    title: 'No items yet',
    description: 'Get started by creating your first item or importing data.',
    toneClass: 'bg-muted text-muted-foreground',
  },
  'no-results': {
    icon: 'lucideSearchX',
    title: 'No matching results',
    description: 'Try adjusting your search query or clearing active filters.',
    toneClass: 'bg-accent text-accent-foreground',
  },
  error: {
    icon: 'lucideTriangleAlert',
    title: 'Something went wrong',
    description: 'We could not load this content right now. Please try again.',
    toneClass: 'bg-danger-soft text-danger',
  },
  'no-access': {
    icon: 'lucideLock',
    title: 'Access restricted',
    description: 'You do not have permission to view this section. Contact an admin.',
    toneClass: 'bg-warning-soft text-warning',
  },
  offline: {
    icon: 'lucideWifiOff',
    title: 'You are offline',
    description: 'Check your network connection and retry once back online.',
    toneClass: 'bg-muted text-muted-foreground',
  },
  'coming-soon': {
    icon: 'lucideSparkles',
    title: 'Coming soon',
    description: 'This view is in development and will be available in an upcoming release.',
    toneClass: 'bg-accent text-accent-foreground',
  },
};

/**
 * Block: Empty States Set (free)
 * Reusable accessible empty-state card with six semantic presets (`no-data`,
 * `no-results`, `error`, `no-access`, `offline`, `coming-soon`).
 *
 * @example
 * <arc-empty-state
 *   variant="no-results"
 *   primaryActionLabel="Reset filters"
 *   (primaryAction)="resetFilters()" />
 */
@Component({
  selector: 'arc-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmSkeletonImports, NgIcon],
  providers: [
    provideIcons({
      lucideInbox,
      lucideSearchX,
      lucideTriangleAlert,
      lucideLock,
      lucideWifiOff,
      lucideSparkles,
    }),
  ],
  host: { class: 'block min-w-0' },
  template: `
    <div
      class="flex h-full flex-col items-center justify-center rounded-xl border border-dashed bg-card text-center text-card-foreground"
      [class]="compact() ? 'px-4 py-8' : 'px-6 py-12'"
      [style.animation]="'arc-rise var(--duration-slow) var(--ease-out) both'"
    >
      @if (loading()) {
        <div class="flex flex-col items-center gap-3" aria-busy="true" aria-label="Loading empty state">
          <hlm-skeleton class="size-12 rounded-full" />
          <hlm-skeleton class="h-4 w-36" />
          <hlm-skeleton class="h-3.5 w-52" />
        </div>
      } @else {
        <span
          class="grid size-12 place-items-center rounded-full ring-8 ring-muted/40"
          [class]="preset().toneClass"
          aria-hidden="true"
        >
          <ng-icon [name]="preset().icon" class="size-5" />
        </span>

        <h3 class="mt-5 text-sm font-semibold text-foreground">{{ resolvedTitle() }}</h3>
        <p class="mt-1.5 max-w-xs text-sm text-muted-foreground">{{ resolvedDescription() }}</p>

        @if (primaryActionLabel() || secondaryActionLabel()) {
          <div class="mt-5 flex flex-wrap items-center justify-center gap-2">
            @if (primaryActionLabel()) {
              <button hlmBtn size="sm" type="button" (click)="primaryAction.emit()">
                {{ primaryActionLabel() }}
              </button>
            }
            @if (secondaryActionLabel()) {
              <button hlmBtn variant="outline" size="sm" type="button" (click)="secondaryAction.emit()">
                {{ secondaryActionLabel() }}
              </button>
            }
          </div>
        }
      }
    </div>
  `,
})
export class ArcEmptyState {
  /** Semantic preset driving the icon, tone, and default copy. */
  readonly variant = input<EmptyStateVariant>('no-data');
  /** Optional custom heading overriding the preset default. */
  readonly title = input<string>();
  /** Optional custom message overriding the preset default. */
  readonly description = input<string>();
  /** Optional primary button label. */
  readonly primaryActionLabel = input<string>();
  /** Optional secondary outline button label. */
  readonly secondaryActionLabel = input<string>();
  /** Uses tighter vertical padding when `true`. */
  readonly compact = input(false);
  /** Displays skeleton placeholders when `true`. */
  readonly loading = input(false);

  /** Emitted when the primary button is clicked. */
  readonly primaryAction = output<void>();
  /** Emitted when the secondary button is clicked. */
  readonly secondaryAction = output<void>();

  protected readonly preset = computed(() => PRESETS[this.variant()]);
  protected readonly resolvedTitle = computed(() => this.title() ?? this.preset().title);
  protected readonly resolvedDescription = computed(
    () => this.description() ?? this.preset().description,
  );
}
