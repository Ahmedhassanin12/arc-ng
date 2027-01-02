import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { ArcCountUp, HlmSkeletonImports } from '@arc-ng/ui';

export type ComparisonBillingCycle = 'monthly' | 'annual';

export interface ComparisonPlan {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly monthlyPrice: number;
  readonly annualPrice: number;
  readonly badge?: string;
  readonly highlighted?: boolean;
  readonly ctaLabel: string;
}

export interface ComparisonFeatureRow {
  readonly id: string;
  readonly label: string;
  readonly group: string;
  readonly detail?: string;
  readonly values: Readonly<Record<string, boolean | string>>;
}

/** Written for the website only, to show what the Pro block looks like. It shares no code with it. */
@Component({
  selector: 'app-demo-feature-comparison',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCountUp, HlmSkeletonImports],
  host: { class: '@container block' },
  template: `
    <div class="scene-sky rounded-xl px-4 pt-12 pb-4 @3xl:px-9 @3xl:pb-9">
    <div class="mb-8 flex flex-wrap items-end gap-6">
      <div class="me-auto max-w-2xl">
        <h2 class="text-section font-semibold">{{ title() }}</h2>
        <p class="mt-2 text-base/7">{{ description() }}</p>
      </div>
      @if (showBillingToggle()) {
        <div class="flex gap-1 rounded-full bg-card p-1 text-sm text-card-foreground" role="group" aria-label="Billing">
          <button type="button" [class]="toggle(cycle() === 'monthly')" [attr.aria-pressed]="cycle() === 'monthly'" (click)="cycle.set('monthly')">Monthly</button>
          <button type="button" [class]="toggle(cycle() === 'annual')" [attr.aria-pressed]="cycle() === 'annual'" (click)="cycle.set('annual')">Annual, {{ annualBadge().toLowerCase() }}</button>
        </div>
      }
    </div>
    @if (loading()) {
      <hlm-skeleton class="h-96 rounded-xl" />
    } @else if (!plans().length) {
      <p class="rounded-xl bg-card p-16 text-center text-sm text-card-foreground">{{ emptyLabel() }}</p>
    } @else {
      <div class="relative overflow-x-auto rounded-xl bg-card text-card-foreground shadow-dialog outline-none focus-visible:ring-2 focus-visible:ring-ring" tabindex="0" role="region" aria-label="Plans">
        <table class="w-full min-w-2xl text-start text-sm">
          <thead>
            <tr>
              <td></td>
              @for (plan of plans(); track plan.id) {
                <th scope="col" class="w-1/4 space-y-3 p-5 text-start align-top font-normal" [class]="plan.highlighted ? 'scene-lit' : ''">
                  <p class="font-semibold">{{ plan.name }} @if (plan.badge) {<small class="ms-1 text-xs font-medium">{{ plan.badge }}</small>}</p>
                  <p><arc-count-up class="text-display font-semibold" format="currency" [currency]="currency()" [locale]="locale()" [value]="cycle() === 'annual' ? plan.annualPrice : plan.monthlyPrice" /> a month</p>
                  <p>{{ plan.summary }}</p>
                  <button
                    type="button"
                    [class]="plan.highlighted ? 'bg-brand-foreground text-[var(--brand)] hover:opacity-90 active:opacity-80' : 'raised-ink'"
                    class="min-h-10 w-full cursor-pointer rounded-md px-3 font-medium outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 pointer-coarse:min-h-11"
                    (click)="planSelect.emit({ plan, cycle: cycle() })"
                  >{{ plan.ctaLabel }}</button>
                </th>
              }
            </tr>
          </thead>
          @for (group of groups(); track group) {
            <tbody class="divide-y divide-border border-t border-border">
              <tr>
                <th scope="rowgroup" class="text-start">
                  <button type="button" class="w-full cursor-pointer p-4 text-start text-base font-semibold outline-none hover:bg-hover active:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset" [attr.aria-expanded]="!closed().includes(group)" (click)="flip(group)">{{ group }}</button>
                </th>
                @for (plan of plans(); track plan.id) {<td [class.bg-brand-soft]="plan.highlighted"></td>}
              </tr>
              @for (row of features(); track row.id) {
                @if (row.group === group && !closed().includes(group)) {
                  <tr>
                    <th scope="row" class="p-4 text-start font-normal">{{ row.label }}<small class="block text-sm text-muted-foreground">{{ row.detail }}</small></th>
                    @for (plan of plans(); track plan.id) {
                      <td class="px-5 font-medium" [class.bg-brand-soft]="plan.highlighted">{{ words(row.values[plan.id]) }}</td>
                    }
                  </tr>
                }
              }
            </tbody>
          }
        </table>
      </div>
    }
    </div>
  `,
})
export class DemoFeatureComparison {
  readonly title = input('Compare plans');
  readonly description = input<string>();
  readonly plans = input.required<readonly ComparisonPlan[]>();
  readonly features = input.required<readonly ComparisonFeatureRow[]>();
  readonly currency = input('USD');
  readonly locale = input('en');
  readonly annualBadge = input('Save 20%');
  readonly showBillingToggle = input(true);
  readonly loading = input(false);
  readonly emptyLabel = input('No plans configured yet.');
  readonly cycle = model<ComparisonBillingCycle>('annual');
  readonly planSelect = output<{ readonly plan: ComparisonPlan; readonly cycle: ComparisonBillingCycle }>();

  protected readonly closed = signal<readonly string[]>([]);
  protected readonly groups = computed(() => [...new Set(this.features().map((row) => row.group))]);

  protected toggle(on: boolean): string {
    return `min-h-8 cursor-pointer rounded-full px-4 outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11 ${on ? 'bg-brand text-brand-foreground hover:bg-brand-hover' : 'hover:bg-hover active:bg-accent'}`;
  }

  protected flip(group: string): void {
    this.closed.update((all) => (all.includes(group) ? all.filter((name) => name !== group) : [...all, group]));
  }

  protected words(value: boolean | string | undefined): string {
    return value === true ? 'Yes' : value || 'No';
  }
}
