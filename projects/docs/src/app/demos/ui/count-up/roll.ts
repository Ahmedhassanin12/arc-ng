import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcCountUp, HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-count-up-roll-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCountUp, HlmButtonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap items-center gap-4">
      <arc-count-up class="w-32 text-figure font-semibold" [value]="revenue()" format="currency" mode="roll" />
      <div class="flex items-center gap-2">
        <button hlmBtn variant="outline" size="sm" type="button" (click)="addSale()">
          Add a sale
        </button>
        <button hlmBtn variant="outline" size="sm" type="button" (click)="refund()">
          Refund
        </button>
      </div>
    </div>
  `,
})
export class CountUpRollExample {
  protected readonly revenue = signal(48210);

  protected addSale(): void {
    this.revenue.update((value) => value + 1290);
  }

  protected refund(): void {
    this.revenue.update((value) => Math.max(0, value - 450));
  }
}
