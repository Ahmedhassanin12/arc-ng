import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ArcEmptyState } from '@arc-ng/blocks';
import { ArcSegmented, HlmInputGroupImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { BlockPreview } from '../block-preview';
import { ComponentPicture } from '../component-picture';
import { FitStage } from '../shared/fit-stage';
import { TierBadge } from '../shared/tier-badge';
import type { ItemKind, ItemTier } from '../site-content';
import { SITE_COUNTS, groupItems, itemPath, itemsOf } from '../site-data';

/** Width that shows each block at its best, in rem. */
const BLOCK_WIDTHS: Readonly<Record<string, number>> = {
  'activity-feed': 36,
  'agent-run': 36,
  'agent-steps': 34,
  'approval-queue': 36,
  'area-chart-card': 38,
  'audit-log': 40,
  'auth-screens': 28,
  'bar-chart-card': 38,
  'billing-overview': 42,
  'chat-panel': 38,
  'cta-footer': 54,
  'data-table': 46,
  'date-range-picker': 36,
  'donut-chart-card': 36,
  'empty-states': 40,
  'faq-section': 48,
  'feature-comparison': 52,
  'file-upload': 38,
  'kanban-board': 50,
  'message-actions': 34,
  'message-list': 34,
  'model-picker': 24,
  'multi-step-form': 36,
  'notifications-inbox': 28,
  'permissions-matrix': 46,
  'pricing-picker': 54,
  'prompt-input': 34,
  'run-checkpoints': 36,
  'settings-sections': 36,
  'sidebar-nav': 42,
  'stats-overview': 44,
  'suggested-prompts': 38,
  'team-members': 38,
  'tool-usage': 40,
  'top-bar': 42,
  'usage-meter': 26,
};

/** Gallery of every component or every block, by what it is for. */
@Component({
  selector: 'app-catalog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ArcEmptyState,
    ArcSegmented,
    BlockPreview,
    ComponentPicture,
    FitStage,
    HlmInputGroupImports,
    NgIcon,
    RouterLink,
    TierBadge,
  ],
  providers: [provideIcons({ lucideSearch })],
  template: `
    <div>
      <div class="pt-10 pb-24">
        <header>
          <h1 class="text-display font-semibold">{{ isComponents() ? 'Components' : 'Blocks' }}</h1>
          <p class="mt-3 max-w-[60ch] text-base/7 text-muted-foreground">
            {{ text() }}
          </p>
        </header>

        <div #start class="mt-6 scroll-mt-26 lg:scroll-mt-14"></div>
        <div class="top-26 z-20 -mx-1 lg:top-14 grid gap-3 border-b border-border bg-background sm:sticky px-1 py-3">
          <div class="flex flex-wrap gap-3">
            <hlm-input-group class="min-w-48 flex-1">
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
              <arc-segmented [options]="tiers" [value]="tier()" (valueChange)="chooseTier($event)" label="Price" />
            }
          </div>
          <div class="-mx-1 flex gap-1 overflow-x-auto p-1 [scrollbar-width:none]" role="group" aria-label="Category">
            @for (option of categories(); track option.name) {
              <button
                type="button"
                class="flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm font-medium outline-none transition-colors duration-(--duration-fast) focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-11"
                [class]="category() === option.name ? 'bg-accent' : 'text-muted-foreground hover:text-foreground'"
                [attr.aria-pressed]="category() === option.name"
                (click)="chooseCategory(option.name)"
              >
                {{ option.name }}
                <span class="font-normal text-muted-foreground tabular-nums">{{ option.count }}</span>
              </button>
            }
          </div>
          <p class="sr-only" aria-live="polite">{{ filtering() ? matches().length + ' of ' + all().length + ' shown' : '' }}</p>
        </div>

        <div class="min-h-dvh">
          @if (matches().length) {
            <!-- One grid without group headings: small groups would leave holes in it. -->
            <ul class="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2" [class.xl:grid-cols-3]="isComponents()">
              @for (item of matches(); track item.name) {
                <li class="group relative min-w-0">
                  @if (isComponents()) {
                    <app-fit-stage
                      class="aspect-4/3 transition-colors duration-(--duration-fast) group-hover:border-input"
                      [space]="tall.has(item.name) ? 12 : 24"
                    >
                      @defer (on viewport; hydrate on viewport) {
                        <app-component-picture [name]="item.name" />
                      } @placeholder {
                        <span class="block h-px"></span>
                      }
                    </app-fit-stage>
                  } @else {
                    <app-fit-stage
                      class="aspect-4/3 transition-colors duration-(--duration-fast) group-hover:border-input"
                      [width]="widthOf(item.name)"
                      [space]="20"
                    >
                      @defer (on viewport; hydrate on viewport) {
                        <app-block-preview [slug]="item.name" />
                      } @placeholder {
                        <span class="block h-px"></span>
                      }
                    </app-fit-stage>
                  }
                  <h2 class="mt-3 flex items-center justify-between gap-2 text-base font-medium">
                    <!-- The whole cell opens the page. -->
                    <a
                      [routerLink]="path(item)"
                      class="rounded-lg outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-4 focus-visible:after:ring-offset-background"
                      >{{ item.title }}</a
                    >
                    @if (isComponents()) {
                      <span class="text-sm font-normal text-muted-foreground">{{ item.category }}</span>
                    } @else {
                      <app-tier-badge [tier]="item.tier" />
                    }
                  </h2>
                  <p class="mt-0.5 text-sm/6 text-muted-foreground">{{ item.summary }}</p>
                </li>
              }
            </ul>
          } @else {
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
    </div>
  `,
})
export class Catalog {
  /** Whether to list components or blocks. */
  readonly kind = input.required<ItemKind>();

  private readonly start = viewChild.required<ElementRef<HTMLElement>>('start');
  /** Tall pictures get less room around them, so they are not drawn too small. */
  protected readonly tall: ReadonlySet<string> = new Set(['calendar', 'date-picker']);
  protected readonly path = itemPath;
  protected readonly tiers = [
    { value: 'all' as const, label: 'All' },
    { value: 'free' as const, label: 'Free' },
    { value: 'pro' as const, label: 'Pro' },
  ];
  private readonly meta = inject(Meta);
  protected readonly isComponents = computed(() => this.kind() === 'component');
  protected readonly text = computed(() =>
    this.isComponents()
      ? `${SITE_COUNTS.components} small pieces for forms, menus and data. All are free, in personal and commercial projects.`
      : `${SITE_COUNTS.blocks} finished parts for any app, ${SITE_COUNTS.freeBlocks} free and ${SITE_COUNTS.proBlocks} Pro. Pass in your data and place them on a page.`,
  );
  protected readonly all = computed(() => itemsOf(this.kind()));
  protected readonly query = linkedSignal({ source: this.kind, computation: () => '' });
  protected readonly category = linkedSignal({ source: this.kind, computation: () => 'All' });
  protected readonly tier = signal<'all' | ItemTier>('all');
  protected readonly filtering = computed(
    () => this.query().trim() !== '' || this.category() !== 'All' || (!this.isComponents() && this.tier() !== 'all'),
  );
  private readonly description = effect(() => this.meta.updateTag({ name: 'description', content: this.text() }));
  protected readonly categories = computed(() => [
    { name: 'All', count: this.all().length },
    ...groupItems(this.all()).map((group) => ({ name: group.category, count: group.items.length })),
  ]);
  protected readonly matches = computed(() => {
    const words = this.query().toLowerCase().split(/\s+/).filter(Boolean);
    const tier = this.isComponents() ? 'all' : this.tier();
    const category = this.category();
    return this.all().filter((item) => {
      const text = `${item.title} ${item.name} ${item.category} ${item.summary}`.toLowerCase();
      return (
        (tier === 'all' || item.tier === tier) &&
        (category === 'All' || item.category === category) &&
        words.every((word) => text.includes(word))
      );
    });
  });

  protected widthOf(name: string): number {
    return BLOCK_WIDTHS[name] ?? 40;
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.showStart();
  }

  protected chooseCategory(name: string): void {
    this.category.set(name);
    this.showStart();
  }

  protected chooseTier(tier: 'all' | ItemTier | undefined): void {
    this.tier.set(tier ?? 'all');
    this.showStart();
  }

  protected clear(): void {
    this.query.set('');
    this.category.set('All');
    this.tier.set('all');
  }

  /** New results start at the top. The filters are sticky, so they stay where they are. */
  private showStart(): void {
    const start = this.start().nativeElement;
    if (start.getBoundingClientRect().top < 0) start.scrollIntoView();
  }
}
