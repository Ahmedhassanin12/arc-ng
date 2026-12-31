import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcStepper, type StepperStep } from '@arc-ng/ui';

@Component({
  selector: 'app-stepper-tracking-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcStepper],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="w-full max-w-md overflow-hidden rounded-lg border border-border bg-card shadow-panel">
      <div class="flex items-center justify-between border-b border-border px-5 py-3.5">
        <div>
          <p class="text-sm font-semibold text-foreground">Shipment #TRK-9042</p>
          <p class="text-xs text-muted-foreground">Signed by front desk</p>
        </div>
        <span class="rounded-sm bg-success-soft px-2 py-0.5 text-xs font-medium text-success">Delivered</span>
      </div>

      <div class="p-5">
        <arc-stepper
          orientation="vertical"
          [steps]="steps"
          [activeStep]="4"
          label="Shipment timeline"
        />
      </div>
    </div>
  `,
})
export class StepperTrackingExample {
  protected readonly steps: readonly StepperStep[] = [
    { id: 'placed', title: 'Order placed', description: 'Confirmed and sent to fulfillment.', meta: 'Oct 21, 09:14' },
    { id: 'packed', title: 'Packed at Rotterdam hub', description: 'Passed quality check and labeled.', meta: 'Oct 21, 16:40' },
    { id: 'out', title: 'Out for delivery', description: 'Loaded on local courier van.', meta: 'Oct 23, 07:55' },
    { id: 'delivered', title: 'Delivered', description: 'Left with building reception.', meta: 'Oct 23, 11:22' },
  ];
}
