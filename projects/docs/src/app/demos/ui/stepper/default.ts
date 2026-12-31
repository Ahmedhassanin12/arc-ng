import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ArcStepper, HlmButtonImports, type StepperStep } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheckCircle2, lucideCreditCard, lucideTruck } from '@ng-icons/lucide';

@Component({
  selector: 'app-stepper-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcStepper, HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideTruck, lucideCreditCard, lucideCheckCircle2 })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="w-full max-w-xl overflow-hidden rounded-lg border border-border bg-card shadow-panel">
      <div class="border-b border-border p-5">
        <arc-stepper
          [steps]="steps"
          [(activeStep)]="activeStep"
          [(furthestStep)]="furthestStep"
          [linear]="true"
          label="Checkout steps"
        />
      </div>

      <div class="min-h-40 p-5">
        @switch (activeStep()) {
          @case (0) {
            <div class="grid gap-4">
              <div class="flex items-start gap-3">
                <ng-icon name="lucideTruck" class="mt-0.5 icon-4 icon-muted-foreground" aria-hidden="true" />
                <div>
                  <p class="text-sm font-medium text-foreground">Maya Lin</p>
                  <p class="text-sm text-muted-foreground">418 Market St, Suite 400, San Francisco, CA 94105</p>
                </div>
              </div>
              <div class="grid gap-2 sm:grid-cols-2" role="group" aria-label="Delivery speed">
                <button
                  type="button"
                  class="flex cursor-pointer items-center justify-between rounded-md border p-3 text-start text-sm outline-none transition-colors duration-(--duration-fast) hover:bg-hover active:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                  [class]="shipping() === 'standard' ? 'border-primary bg-accent font-medium text-foreground' : 'border-border bg-card text-muted-foreground'"
                  [attr.aria-pressed]="shipping() === 'standard'"
                  (click)="shipping.set('standard')"
                >
                  <span>Standard (4–5 days)</span>
                  <span class="tabular-nums text-foreground">Free</span>
                </button>
                <button
                  type="button"
                  class="flex cursor-pointer items-center justify-between rounded-md border p-3 text-start text-sm outline-none transition-colors duration-(--duration-fast) hover:bg-hover active:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                  [class]="shipping() === 'express' ? 'border-primary bg-accent font-medium text-foreground' : 'border-border bg-card text-muted-foreground'"
                  [attr.aria-pressed]="shipping() === 'express'"
                  (click)="shipping.set('express')"
                >
                  <span>Express courier</span>
                  <span class="tabular-nums text-foreground">$14</span>
                </button>
              </div>
            </div>
          }
          @case (1) {
            <div class="grid gap-3">
              <div class="flex items-start gap-3">
                <ng-icon name="lucideCreditCard" class="mt-0.5 icon-4 icon-muted-foreground" aria-hidden="true" />
                <div>
                  <p class="text-sm font-medium text-foreground">Visa ending in 4242</p>
                  <p class="text-sm text-muted-foreground">Expires 09/28. Billing address matches shipping destination.</p>
                </div>
              </div>
              <div class="rounded-md border border-border bg-muted px-3 py-2 text-xs text-muted-foreground">
                Card will be authorized only when you confirm the order on the next step.
              </div>
            </div>
          }
          @case (2) {
            <div class="divide-y divide-border text-sm">
              <div class="flex justify-between pb-2.5">
                <span class="text-foreground">Studio Desk Lamp (Matte Stone)</span>
                <span class="tabular-nums text-foreground">$168.00</span>
              </div>
              <div class="flex justify-between py-2.5">
                <span class="text-muted-foreground">{{ shipping() === 'express' ? 'Express courier' : 'Standard delivery' }}</span>
                <span class="tabular-nums text-foreground">{{ shippingFeeLabel() }}</span>
              </div>
              <div class="flex justify-between pt-2.5 font-semibold text-foreground">
                <span>Total due</span>
                <span class="tabular-nums">{{ totalLabel() }}</span>
              </div>
            </div>
          }
          @default {
            <div class="flex items-start gap-3">
              <span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                <ng-icon name="lucideCheckCircle2" class="icon-4" aria-hidden="true" />
              </span>
              <div>
                <p class="text-sm font-semibold text-foreground">Order #ARC-4821 placed</p>
                <p class="mt-1 text-sm text-muted-foreground">
                  Confirmation sent to maya&#64;northstar.example. Estimated arrival:
                  {{ shipping() === 'express' ? 'Tomorrow by 18:00' : 'Oct 28' }}.
                </p>
              </div>
            </div>
          }
        }
      </div>

      <div class="flex items-center justify-between border-t border-border px-5 py-3.5">
        @if (activeStep() > 0 && activeStep() < 3) {
          <button hlmBtn variant="outline" size="sm" type="button" (click)="back()">Back</button>
        } @else {
          <span class="text-xs text-muted-foreground tabular-nums">
            {{ activeStep() < 3 ? 'Step ' + (activeStep() + 1) + ' of 3' : 'Completed' }}
          </span>
        }
        <button hlmBtn size="sm" type="button" (click)="next()">
          @switch (activeStep()) {
            @case (0) { Continue to payment }
            @case (1) { Review order }
            @case (2) { Place order }
            @default { Start new order }
          }
        </button>
      </div>
    </div>
  `,
})
export class StepperDefaultExample {
  protected readonly steps: readonly StepperStep[] = [
    { id: 'shipping', title: 'Shipping', description: 'Address and carrier' },
    { id: 'payment', title: 'Payment', description: 'Card or invoice' },
    { id: 'review', title: 'Review', description: 'Confirm order' },
  ];
  protected readonly activeStep = signal(0);
  protected readonly furthestStep = signal(0);
  protected readonly shipping = signal<'standard' | 'express'>('standard');

  protected readonly shippingFeeLabel = computed(() => (this.shipping() === 'express' ? '$14.00' : 'Free'));
  protected readonly totalLabel = computed(() => (this.shipping() === 'express' ? '$182.00' : '$168.00'));

  protected back(): void {
    this.activeStep.update((step) => Math.max(0, step - 1));
  }

  protected next(): void {
    if (this.activeStep() >= 3) {
      this.activeStep.set(0);
      this.furthestStep.set(0);
      return;
    }
    this.activeStep.update((step) => step + 1);
  }
}
