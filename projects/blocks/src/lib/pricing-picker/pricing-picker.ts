import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import {
  ArcCountUp,
  ArcSegmented,
  HlmBadgeImports,
  HlmButtonImports,
  HlmCardImports,
  HlmSkeletonImports,
  type SegmentOption,
} from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideSparkles } from '@ng-icons/lucide';

export type BillingCycle = 'monthly' | 'annual';

export interface PricingPlan {
  /** Stable unique plan id. */
  readonly id: string;
  /** Display name (e.g. `'Starter'`, `'Pro'`, `'Team'`). */
  readonly name: string;
  /** Short plan summary. */
  readonly description: string;
  /** Price per month when billed monthly. */
  readonly monthlyPrice: number;
  /** Price per month (or period equivalent) when billed annually. */
  readonly annualPrice: number;
  /** Optional suffix label (defaults to `'/mo'`). */
  readonly priceSuffix?: string;
  /** Optional badge text (e.g. `'Most popular'`). */
  readonly badge?: string;
  /** Visually emphasizes the card when `true`. */
  readonly highlighted?: boolean;
  /** Ordered list of included features. */
  readonly features: readonly string[];
  /** CTA button label. */
  readonly ctaLabel: string;
}

/**
 * Block: Pricing / Plan Picker (free)
 * Responsive pricing grid with monthly/annual segmented toggle, animated
 * price count-up, savings badge, highlighted tier, and feature checklist.
 *
 * @example
 * <arc-pricing-picker
 *   title="Pricing"
 *   [plans]="plans"
 *   [(cycle)]="billingCycle"
 *   (planSelect)="onChoosePlan($event)" />
 */
@Component({
  selector: 'arc-pricing-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ArcCountUp,
    ArcSegmented,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmSkeletonImports,
    NgIcon,
  ],
  providers: [provideIcons({ lucideCheck, lucideSparkles })],
  host: { class: 'block min-w-0' },
  template: `
    <section>
      <header class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-lg font-semibold tracking-tight">{{ title() }}</h2>
          @if (description()) {
            <p class="mt-1 text-sm text-muted-foreground">{{ description() }}</p>
          }
        </div>
        @if (showBillingToggle()) {
          <div class="flex flex-wrap items-center gap-2.5">
            <arc-segmented [options]="cycleOptions" [(value)]="cycle" label="Billing cycle" />
            @if (annualSavingsLabel() && cycle() === 'annual') {
              <span hlmBadge variant="secondary" class="bg-success-soft font-semibold text-success">
                <ng-icon name="lucideSparkles" aria-hidden="true" />
                {{ annualSavingsLabel() }}
              </span>
            }
          </div>
        }
      </header>

      @if (loading()) {
        <div
          class="grid gap-5 lg:grid-cols-3"
          role="status"
          aria-busy="true"
          aria-label="Loading pricing plans"
        >
          @for (sk of [1, 2, 3]; track sk) {
            <div hlmCard class="shadow-card">
              <div hlmCardContent class="grid gap-4">
                <hlm-skeleton class="h-5 w-24" />
                <hlm-skeleton class="h-9 w-32" />
                <hlm-skeleton class="h-4 w-full" />
                <hlm-skeleton class="h-4 w-5/6" />
                <hlm-skeleton class="mt-2 h-9 w-full" />
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="grid gap-5 lg:grid-cols-3">
          @for (plan of plans(); track plan.id; let i = $index) {
            @let price = cycle() === 'annual' ? plan.annualPrice : plan.monthlyPrice;
            @let isSelected = selectedPlanId() === plan.id;
            <article
              hlmCard
              class="transition-[box-shadow,translate] duration-(--duration-base) ease-out hover:-translate-y-0.5 hover:shadow-card-hover"
              [class]="cardClasses(plan, isSelected)"
              [style.animation]="'arc-rise var(--duration-slow) var(--ease-out) both'"
              [style.animation-delay]="i * 60 + 'ms'"
            >
              <header hlmCardHeader>
                <h3 hlmCardTitle class="font-semibold">{{ plan.name }}</h3>
                <p hlmCardDescription class="col-span-full">{{ plan.description }}</p>
                @if (plan.badge) {
                  <div hlmCardAction class="row-span-1">
                    <span hlmBadge variant="secondary" class="bg-accent font-semibold text-accent-foreground">
                      {{ plan.badge }}
                    </span>
                  </div>
                }
              </header>

              <div hlmCardContent class="flex flex-1 flex-col gap-6">
                <p class="flex items-baseline gap-1">
                  <span class="text-4xl font-semibold tracking-tight text-foreground">
                    <arc-count-up
                      [value]="price"
                      format="currency"
                      [currency]="currency()"
                      [locale]="locale()"
                      [fractionDigits]="priceDigits(price)"
                      [duration]="450"
                    />
                  </span>
                  @if (price > 0) {
                    <span class="text-sm text-muted-foreground">{{ plan.priceSuffix ?? '/mo' }}</span>
                  }
                </p>

                <ul class="grid gap-2.5 text-sm">
                  @for (feature of plan.features; track $index) {
                    <li class="flex items-start gap-2.5">
                      <ng-icon
                        name="lucideCheck"
                        class="mt-0.5 size-4 shrink-0 text-success"
                        aria-hidden="true"
                      />
                      <span class="text-foreground">{{ feature }}</span>
                    </li>
                  }
                </ul>
              </div>

              <footer hlmCardFooter>
                <button
                  hlmBtn
                  type="button"
                  class="w-full"
                  [variant]="plan.highlighted ? 'default' : 'outline'"
                  (click)="choosePlan(plan)"
                >
                  {{ isSelected ? 'Selected — ' + plan.name : plan.ctaLabel }}
                </button>
              </footer>
            </article>
          } @empty {
            <div class="col-span-full rounded-xl border border-dashed px-4 py-12 text-center">
              <p class="text-sm font-semibold text-foreground">{{ emptyTitle() }}</p>
              <p class="mt-1 text-sm text-muted-foreground">{{ emptyDescription() }}</p>
            </div>
          }
        </div>
      }
    </section>
  `,
})
export class ArcPricingPicker {
  /** Section heading. */
  readonly title = input('Simple, transparent pricing');
  /** Optional subtitle. */
  readonly description = input<string>();
  /** Pricing plans to render. */
  readonly plans = input.required<readonly PricingPlan[]>();
  /** ISO currency code used for price formatting. */
  readonly currency = input('USD');
  /** Locale used for price formatting. */
  readonly locale = input('en-US');
  /** Savings badge displayed when `annual` cycle is active. */
  readonly annualSavingsLabel = input('Save 20%');
  /** Displays the monthly/annual segmented toggle when `true`. */
  readonly showBillingToggle = input(true);
  /** Displays skeleton placeholder cards when `true`. */
  readonly loading = input(false);
  /** Heading shown when `plans` is empty. */
  readonly emptyTitle = input('No plans available');
  /** Supporting message shown when `plans` is empty. */
  readonly emptyDescription = input('Check back soon for available plans.');

  /** Active billing cycle (two-way bindable). */
  readonly cycle = model<BillingCycle>('annual');
  /** Currently selected plan id (two-way bindable). */
  readonly selectedPlanId = model<string>();

  /** Emitted when a user clicks a plan CTA button. */
  readonly planSelect = output<{ readonly plan: PricingPlan; readonly cycle: BillingCycle }>();

  protected readonly cycleOptions: SegmentOption<BillingCycle>[] = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'annual', label: 'Annual' },
  ];

  /** Ring and elevation for emphasized cards, replacing the default `HlmCard` ring. */
  protected cardClasses(plan: PricingPlan, isSelected: boolean): string {
    const ring = plan.highlighted || isSelected ? 'ring-2 ring-primary' : '';
    return `${ring} ${plan.highlighted ? 'shadow-card-hover' : 'shadow-card'}`.trim();
  }

  /** Shows cents only for prices that have them (`$12`, but `$9.99`). */
  protected priceDigits(price: number): number {
    return Number.isInteger(price) ? 0 : 2;
  }

  protected choosePlan(plan: PricingPlan): void {
    this.selectedPlanId.set(plan.id);
    this.planSelect.emit({ plan, cycle: this.cycle() });
  }
}
