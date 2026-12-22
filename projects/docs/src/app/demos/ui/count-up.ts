import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcCountUp, HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-count-up-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCountUp, HlmButtonImports],
  template: `
    <div class="flex items-center gap-6">
      <arc-count-up class="w-32 text-figure font-semibold" [value]="revenue()" format="currency" />
      <button hlmBtn variant="outline" size="sm" type="button" (click)="addSale()">
        Add a sale
      </button>
    </div>
  `,
})
export class CountUpDemo {
  protected readonly revenue = signal(48210);

  protected addSale(): void {
    this.revenue.update((value) => value + 1290);
  }
}
