import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import {
  ArcCountUp,
  ArcSegmented,
  HlmBadgeImports,
  HlmButtonImports,
  HlmSkeletonImports,
  type SegmentOption,
} from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';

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
  /** Gives this plan the primary button when `true`. */
  readonly highlighted?: boolean;
  /** Ordered list of included features. */
  readonly features: readonly string[];
  /** CTA button label. */
  readonly ctaLabel: string;
}

/**
 * Block: Pricing / Plan Picker (free)
 * Plans side by side in one panel, with a monthly/annual switch, prices that count to
 * their new value, a recommended plan, and a feature checklist.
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
    HlmSkeletonImports,
    NgIcon,
  ],
  providers: [provideIcons({ lucideCheck })],
  host: { class: 'block min-w-0' },
  template: `
    <section>
      <header class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-title font-semibold">{{ title() }}</h2>
          @if (description()) {
            <p class="mt-1 text-sm text-muted-foreground">{{ description() }}</p>
          }
        </div>
        @if (showBillingToggle()) {
          <div class="flex flex-wrap items-center gap-3">
            @if (annualSavingsLabel()) {
              <span class="text-sm text-muted-foreground">{{ annualSavingsLabel() }}</span>
            }
            <arc-segmented [options]="cycleOptions" [(value)]="cycle" label="Billing cycle" />
          </div>
        }
      </header>

      <div
        class="grid divide-y divide-border rounded-lg shadow-panel border border-border bg-card text-card-foreground lg:grid-cols-[repeat(var(--plans),minmax(0,1fr))] lg:divide-x lg:divide-y-0"
        [style.--plans]="loading() ? 3 : plans().length || 1"
      >
        @if (loading()) {
          <span class="sr-only" role="status" aria-busy="true">Loading pricing plans</span>
          @for (sk of [1, 2, 3]; track sk) {
            <div class="grid gap-4 p-5" aria-hidden="true">
              <hlm-skeleton class="h-5 w-24" />
              <hlm-skeleton class="h-9 w-32" />
              <hlm-skeleton class="h-9 w-full" />
              <hlm-skeleton class="h-4 w-full" />
              <hlm-skeleton class="h-4 w-5/6" />
            </div>
          }
        } @else {
          @for (plan of plans(); track plan.id) {
            @let price = cycle() === 'annual' ? plan.annualPrice : plan.monthlyPrice;
            @let isSelected = selectedPlanId() === plan.id;
            <article
              class="flex flex-col p-5"
              [class]="isSelected ? 'rounded-lg ring-2 ring-primary ring-inset' : ''"
            >
              <header>
                <div class="flex min-h-5 items-center gap-2">
                  <h3 class="text-sm font-semibold">{{ plan.name }}</h3>
                  @if (plan.badge) {
                    <span hlmBadge variant="secondary">{{ plan.badge }}</span>
                  }
                </div>
                <p class="mt-1 text-sm text-muted-foreground">{{ plan.description }}</p>
              </header>

              <!-- The price and button line up across plans, whatever the length of the text above. -->
              <div class="mt-auto pt-5">
                <p class="flex items-baseline gap-1">
                  <arc-count-up
                    class="text-figure font-semibold"
                    [value]="price"
                    format="currency"
                    [currency]="currency()"
                    [locale]="locale()"
                    [fractionDigits]="priceDigits(price)"
                  />
                  @if (price > 0) {
                    <span class="text-sm text-muted-foreground">{{
                      plan.priceSuffix ?? '/mo'
                    }}</span>
                  }
                </p>
                <button
                  hlmBtn
                  type="button"
                  class="mt-4 w-full"
                  [variant]="plan.highlighted && !isSelected ? 'default' : 'outline'"
                  [attr.aria-pressed]="isSelected"
                  (click)="choosePlan(plan)"
                >
                  @if (isSelected) {
                    <ng-icon name="lucideCheck" aria-hidden="true" />
                    {{ plan.name }} selected
                  } @else {
                    {{ plan.ctaLabel }}
                  }
                </button>
              </div>

              <ul
                class="mt-5 grid content-start gap-2 text-sm"
                [style.min-height.rem]="featureRows() * 1.75 - 0.5"
              >
                @for (feature of plan.features; track $index) {
                  <li class="flex items-start gap-2">
                    <ng-icon
                      name="lucideCheck"
                      class="mt-0.5 icon-4 shrink-0 icon-muted-foreground"
                      aria-hidden="true"
                    />
                    <span>{{ feature }}</span>
                  </li>
                }
              </ul>
            </article>
          } @empty {
            <div class="px-4 py-12 text-center">
              <p class="text-sm font-semibold text-foreground">{{ emptyTitle() }}</p>
              <p class="mt-1 text-sm text-muted-foreground">{{ emptyDescription() }}</p>
            </div>
          }
        }
      </div>
    </section>
  `,
})
export class ArcPricingPicker {
  /** Section heading. */
  readonly title = input('Choose a plan');
  /** Optional subtitle. */
  readonly description = input<string>();
  /** Pricing plans to render. */
  readonly plans = input.required<readonly PricingPlan[]>();
  /** ISO currency code used for price formatting. */
  readonly currency = input('USD');
  /** Locale used for price formatting. */
  readonly locale = input('en-US');
  /** Savings note beside the billing switch, always visible (pass `''` to hide it). */
  readonly annualSavingsLabel = input('Save 20% when billed yearly');
  /** Displays the monthly/annual segmented toggle when `true`. */
  readonly showBillingToggle = input(true);
  /** Displays skeleton placeholders when `true`. */
  readonly loading = input(false);
  /** Heading shown when `plans` is empty. */
  readonly emptyTitle = input('No plans available');
  /** Supporting message shown when `plans` is empty. */
  readonly emptyDescription = input('Contact us and we will set one up for you.');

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

  /** Longest feature list, so every list starts at the same height. */
  protected readonly featureRows = computed(() =>
    Math.max(0, ...this.plans().map((plan) => plan.features.length)),
  );

  /** Shows cents only for prices that have them (`$12`, but `$9.99`). */
  protected priceDigits(price: number): number {
    return Number.isInteger(price) ? 0 : 2;
  }

  protected choosePlan(plan: PricingPlan): void {
    this.selectedPlanId.set(plan.id);
    this.planSelect.emit({ plan, cycle: this.cycle() });
  }
}
