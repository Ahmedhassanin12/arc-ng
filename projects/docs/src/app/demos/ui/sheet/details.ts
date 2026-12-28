import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmSheetImports } from '@arc-ng/ui';

@Component({
  selector: 'app-sheet-details-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmSheetImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-sheet side="right">
      <button hlmBtn variant="outline" type="button" hlmSheetTrigger>Open order 2041</button>
      <hlm-sheet-content *hlmSheetPortal>
        <hlm-sheet-header>
          <h2 hlmSheetTitle>Order 2041</h2>
          <p hlmSheetDescription>Placed on 12 January by Lena Cho</p>
        </hlm-sheet-header>
        <dl class="mx-4 divide-y divide-border">
          @for (line of lines; track line.name) {
            <div class="flex justify-between gap-4 py-3">
              <dt class="text-muted-foreground">{{ line.name }}</dt>
              <dd class="tabular-nums">{{ line.value }}</dd>
            </div>
          }
        </dl>
      </hlm-sheet-content>
    </hlm-sheet>
  `,
})
export class SheetDetailsExample {
  protected readonly lines = [
    { name: 'Items', value: '3' },
    { name: 'Total', value: '$412.00' },
    { name: 'Paid with', value: 'Card ending in 4242' },
    { name: 'Delivery', value: '16 January' },
  ];
}
