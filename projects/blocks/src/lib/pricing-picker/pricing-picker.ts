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
  /** Raises this plan above the others and gives it the primary button. Use it for one plan. */
  readonly highlighted?: boolean;
  /** Optional line above the features (e.g. `'Everything in Starter, plus'`). */
  readonly featuresTitle?: string;
  /** Ordered list of included features. */
  readonly features: readonly string[];
  /** CTA button label. */
  readonly ctaLabel: string;
}

/**
 * Block: Pricing / Plan Picker (free)
 * Plans side by side where there is room, with the recommended one raised above it, a monthly/annual
 * switch, prices that count to their new value beside the old one, and a feature checklist.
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
  host: { class: '@container block min-w-0' },
  template: `
    <section>
      <header class="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-title font-semibold">{{ title() }}</h2>
          @if (description()) {
            <p class="mt-1 text-sm text-muted-foreground">{{ description() }}</p>
          }
        </div>
        @if (showBillingToggle()) {
          <div class="flex flex-wrap items-center gap-3">
            @if (savingsNote()) {
              <span class="text-sm text-muted-foreground">{{ savingsNote() }}</span>
            }
            <arc-segmented [options]="cycleOptions" [(value)]="cycle" label="Billing cycle" />
          </div>
        }
      </header>

      @if (loading()) {
        <span class="sr-only" role="status" aria-busy="true">Loading pricing plans</span>
      }
      <!-- The recommended plan is taller than the panel, so the panel leaves room for it. -->
      <div
        class="grid rounded-lg border border-border bg-card text-card-foreground shadow-panel @3xl:grid-cols-[repeat(var(--plans),minmax(0,1fr))]"
        [class]="!loading() && hasHighlight() ? '@3xl:my-8' : ''"
        [style.--plans]="loading() ? 3 : plans().length || 1"
      >
        @if (loading()) {
          @for (sk of [1, 2, 3]; track sk) {
            <div
              class="grid gap-4 border-border p-6 not-first:border-t @3xl:not-first:border-s @3xl:not-first:border-t-0"
              aria-hidden="true"
            >
              <hlm-skeleton class="h-5 w-24" />
              <hlm-skeleton class="h-11 w-32" />
              <hlm-skeleton class="h-9 w-full" />
              <hlm-skeleton class="h-4 w-full" />
              <hlm-skeleton class="h-4 w-5/6" />
              <hlm-skeleton class="h-4 w-2/3" />
            </div>
          }
        } @else {
          @for (plan of plans(); track plan.id) {
            @let annual = cycle() === 'annual';
            @let price = annual ? plan.annualPrice : plan.monthlyPrice;
            @let isSelected = selectedPlanId() === plan.id;
            <article
              class="relative flex flex-col p-6"
              [class]="
                (plan.highlighted
                  ? 'z-10 -m-px rounded-lg border border-primary bg-popover shadow-popover @3xl:-my-4 @3xl:py-10'
                  : 'border-border not-first:border-t @3xl:not-first:border-s @3xl:not-first:border-t-0') +
                (isSelected ? ' rounded-lg ring-2 ring-primary ring-inset' : '')
              "
            >
              <header>
                <div class="flex min-h-6 items-center justify-between gap-2">
                  <h3 class="text-base font-semibold">{{ plan.name }}</h3>
                  @if (plan.badge) {
                    <span hlmBadge [variant]="plan.highlighted ? 'default' : 'secondary'">{{ plan.badge }}</span>
                  }
                </div>
                <p class="mt-1 text-sm text-muted-foreground">{{ plan.description }}</p>
              </header>

              <!-- The price and button line up across plans, whatever the length of the text above. -->
              <div class="mt-auto pt-6">
                <p class="flex flex-wrap items-baseline gap-x-1.5">
                  <arc-count-up
                    class="text-display font-semibold"
                    [value]="price"
                    format="currency"
                    [currency]="currency()"
                    [locale]="locale()"
                    [fractionDigits]="priceDigits(price)"
                  />
                  @if (price > 0) {
                    <span class="text-sm text-muted-foreground">{{ plan.priceSuffix ?? '/mo' }}</span>
                  }
                  @if (showBillingToggle() && plan.monthlyPrice > plan.annualPrice) {
                    <!-- Keeps its place while monthly prices show. -->
                    <s
                      class="ms-1 text-sm text-muted-foreground"
                      [class.invisible]="!annual"
                      [attr.aria-label]="'Instead of ' + money(plan.monthlyPrice)"
                      >{{ money(plan.monthlyPrice) }}</s
                    >
                  }
                </p>
                <button
                  hlmBtn
                  type="button"
                  class="mt-5 w-full"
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

              <div class="mt-6 border-t border-border pt-5 text-sm">
                @if (hasFeaturesTitle()) {
                  <p class="mb-3 min-h-5 font-medium">{{ plan.featuresTitle }}</p>
                }
                <ul
                  class="grid content-start gap-2.5 @3xl:min-h-(--rows)"
                  [style.--rows]="featureRows() * 1.875 - 0.625 + 'rem'"
                >
                  @for (feature of plan.features; track $index) {
                    <li class="flex items-start gap-2.5">
                      <ng-icon
                        name="lucideCheck"
                        class="mt-0.5 icon-4 shrink-0"
                        [class.icon-muted-foreground]="!plan.highlighted"
                        aria-hidden="true"
                      />
                      <span>{{ feature }}</span>
                    </li>
                  }
                </ul>
              </div>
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
  /** Savings note beside the billing switch. Without one, it is worked out from the prices. Pass `''` to hide it. */
  readonly annualSavingsLabel = input<string>();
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

  protected readonly savingsNote = computed(() => {
    const label = this.annualSavingsLabel();
    if (label !== undefined) return label;
    const savings = this.plans()
      .filter((plan) => plan.monthlyPrice > 0)
      .map((plan) => Math.floor(((plan.monthlyPrice - plan.annualPrice) * 100) / plan.monthlyPrice));
    const most = Math.max(0, ...savings);
    if (most === 0) return '';
    return `Save ${savings.every((saving) => saving === most) ? '' : 'up to '}${most}% when billed yearly`;
  });

  /** Longest feature list, so every list starts at the same height. */
  protected readonly featureRows = computed(() =>
    Math.max(0, ...this.plans().map((plan) => plan.features.length)),
  );

  protected readonly hasHighlight = computed(() => this.plans().some((plan) => plan.highlighted));
  protected readonly hasFeaturesTitle = computed(() =>
    this.plans().some((plan) => plan.featuresTitle),
  );

  protected money(price: number): string {
    return new Intl.NumberFormat(this.locale(), {
      style: 'currency',
      currency: this.currency(),
      minimumFractionDigits: this.priceDigits(price),
      maximumFractionDigits: this.priceDigits(price),
    }).format(price);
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
