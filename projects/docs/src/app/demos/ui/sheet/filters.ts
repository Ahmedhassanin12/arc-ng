import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmCheckboxImports, HlmSheetImports } from '@arc-ng/ui';

@Component({
  selector: 'app-sheet-filters-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCheckboxImports, HlmSheetImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-sheet side="left">
      <button hlmBtn variant="outline" type="button" hlmSheetTrigger>Filter orders</button>
      <hlm-sheet-content *hlmSheetPortal>
        <hlm-sheet-header>
          <h2 hlmSheetTitle>Filter orders</h2>
        </hlm-sheet-header>
        <fieldset class="grid flex-1 content-start gap-3 overflow-y-auto px-4 py-1">
          <legend class="mb-3 text-muted-foreground">Status</legend>
          @for (status of statuses; track status) {
            <label class="flex cursor-pointer items-center gap-2.5"><hlm-checkbox [checked]="status === 'Paid'" /> {{ status }}</label>
          }
        </fieldset>
        <hlm-sheet-footer>
          <button hlmBtn type="button" hlmSheetClose>Show 18 orders</button>
        </hlm-sheet-footer>
      </hlm-sheet-content>
    </hlm-sheet>
  `,
})
export class SheetFiltersExample {
  protected readonly statuses = ['Paid', 'Waiting for payment', 'Refunded', 'Cancelled'];
}
