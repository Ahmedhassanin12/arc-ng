import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { HlmButtonImports, HlmSkeletonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideInbox,
  lucideLock,
  lucideSearchX,
  lucideClock,
  lucideTriangleAlert,
  lucideWifiOff,
} from '@ng-icons/lucide';

export type EmptyStateVariant =
  'no-data' | 'no-results' | 'error' | 'no-access' | 'offline' | 'coming-soon';

interface VariantPreset {
  readonly icon: string;
  readonly title: string;
  readonly description: string;
  /** Icon colour. */
  readonly toneClass: string;
}

const PRESETS: Readonly<Record<EmptyStateVariant, VariantPreset>> = {
  'no-data': {
    icon: 'lucideInbox',
    title: 'No items yet',
    description: 'Get started by creating your first item or importing data.',
    toneClass: 'text-muted-foreground',
  },
  'no-results': {
    icon: 'lucideSearchX',
    title: 'No matching results',
    description: 'Try adjusting your search query or clearing active filters.',
    toneClass: 'text-muted-foreground',
  },
  error: {
    icon: 'lucideTriangleAlert',
    title: 'This content did not load',
    description: 'Check your connection, then try again.',
    toneClass: 'text-danger',
  },
  'no-access': {
    icon: 'lucideLock',
    title: 'You do not have access',
    description: 'Ask a workspace admin for permission to view this section.',
    toneClass: 'text-warning',
  },
  offline: {
    icon: 'lucideWifiOff',
    title: 'You are offline',
    description: 'Check your network connection and retry once back online.',
    toneClass: 'text-muted-foreground',
  },
  'coming-soon': {
    icon: 'lucideClock',
    title: 'Coming soon',
    description: 'This view is in development and will be available in an upcoming release.',
    toneClass: 'text-muted-foreground',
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
      lucideClock,
    }),
  ],
  host: { class: 'block min-w-0' },
  template: `
    <div
      class="flex h-full flex-col items-center justify-center rounded-lg shadow-panel border border-border border-dashed bg-card text-center text-card-foreground"
      [class]="compact() ? 'px-4 py-8' : 'px-6 py-12'"
    >
      @if (loading()) {
        <div
          class="flex flex-col items-center gap-3"
          role="status"
          aria-busy="true"
          aria-label="Loading empty state"
        >
          <hlm-skeleton class="size-5" />
          <hlm-skeleton class="h-4 w-36" />
          <hlm-skeleton class="h-3.5 w-52" />
        </div>
      } @else {
        <span [class]="preset().toneClass" aria-hidden="true">
          <ng-icon [name]="preset().icon" class="block icon-5" />
        </span>

        <h3 class="mt-3 text-sm font-semibold text-foreground">{{ resolvedTitle() }}</h3>
        <p class="mt-1 max-w-xs text-sm text-muted-foreground">{{ resolvedDescription() }}</p>

        @if (primaryActionLabel() || secondaryActionLabel()) {
          <div class="mt-5 flex flex-wrap items-center justify-center gap-2">
            @if (primaryActionLabel()) {
              <button hlmBtn size="sm" type="button" (click)="primaryAction.emit()">
                {{ primaryActionLabel() }}
              </button>
            }
            @if (secondaryActionLabel()) {
              <button
                hlmBtn
                variant="outline"
                size="sm"
                type="button"
                (click)="secondaryAction.emit()"
              >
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
