import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import {
  ArcCountUp,
  ArcSegmented,
  HlmButtonImports,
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
  imports: [ArcCountUp, ArcSegmented, HlmButtonImports, HlmSkeletonImports, NgIcon],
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
              <span class="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
                <ng-icon name="lucideSparkles" class="size-3.5" aria-hidden="true" />
                {{ annualSavingsLabel() }}
              </span>
            }
          </div>
        }
      </header>

      @if (loading()) {
        <div class="grid gap-5 lg:grid-cols-3" aria-busy="true" aria-label="Loading pricing plans">
          @for (sk of [1, 2, 3]; track sk) {
            <div class="grid gap-4 rounded-xl border bg-card p-6 shadow-card">
              <hlm-skeleton class="h-5 w-24" />
              <hlm-skeleton class="h-9 w-32" />
              <hlm-skeleton class="h-4 w-full" />
              <hlm-skeleton class="h-4 w-5/6" />
              <hlm-skeleton class="mt-2 h-9 w-full" />
            </div>
          }
        </div>
      } @else {
        <div class="grid gap-5 lg:grid-cols-3">
          @for (plan of plans(); track plan.id; let i = $index) {
            @let price = cycle() === 'annual' ? plan.annualPrice : plan.monthlyPrice;
            @let isSelected = selectedPlanId() === plan.id;
            <article
              class="relative flex flex-col rounded-xl border bg-card p-6 text-card-foreground shadow-card transition-[box-shadow,translate] duration-(--duration-base) ease-out hover:-translate-y-0.5 hover:shadow-card-hover"
              [class.ring-2]="plan.highlighted || isSelected"
              [class.ring-primary]="plan.highlighted || isSelected"
              [class.shadow-card-hover]="plan.highlighted"
              [style.animation]="'arc-rise var(--duration-slow) var(--ease-out) both'"
              [style.animation-delay]="i * 60 + 'ms'"
            >
              <div class="flex items-start justify-between gap-2">
                <h3 class="text-base font-semibold text-foreground">{{ plan.name }}</h3>
                @if (plan.badge) {
                  <span class="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                    {{ plan.badge }}
                  </span>
                }
              </div>
              <p class="mt-1.5 text-sm text-muted-foreground">{{ plan.description }}</p>

              <div class="mt-5 flex items-baseline gap-1">
                <span class="text-4xl font-semibold tracking-tight text-foreground">
                  <arc-count-up
                    [value]="price"
                    format="currency"
                    [currency]="currency()"
                    [locale]="locale()"
                    [duration]="450"
                  />
                </span>
                @if (price > 0) {
                  <span class="text-sm text-muted-foreground">{{ plan.priceSuffix ?? '/mo' }}</span>
                }
              </div>

              <ul class="mt-6 grid flex-1 gap-2.5 text-sm">
                @for (feature of plan.features; track feature) {
                  <li class="flex items-start gap-2.5 text-muted-foreground">
                    <ng-icon
                      name="lucideCheck"
                      class="mt-0.5 size-4 shrink-0 text-success"
                      aria-hidden="true"
                    />
                    <span class="text-foreground">{{ feature }}</span>
                  </li>
                }
              </ul>

              <button
                hlmBtn
                type="button"
                class="mt-6 w-full"
                [variant]="plan.highlighted ? 'default' : 'outline'"
                (click)="choosePlan(plan)"
              >
                {{ isSelected ? 'Selected — ' + plan.name : plan.ctaLabel }}
              </button>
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

  protected choosePlan(plan: PricingPlan): void {
    this.selectedPlanId.set(plan.id);
    this.planSelect.emit({ plan, cycle: this.cycle() });
  }
}
