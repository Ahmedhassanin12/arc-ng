import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports, HlmFieldImports, HlmInputImports, HlmSheetImports } from '@arc-ng/ui';

@Component({
  selector: 'app-sheet-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmFieldImports, HlmInputImports, HlmSheetImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-sheet side="right">
      <button hlmBtn variant="outline" type="button" hlmSheetTrigger>Edit customer</button>
      <hlm-sheet-content *hlmSheetPortal="let ctx">
        <hlm-sheet-header>
          <h2 hlmSheetTitle>Edit customer</h2>
          <p hlmSheetDescription>{{ customer() }}, since March 2024</p>
        </hlm-sheet-header>
        <hlm-field-group class="flex-1 overflow-y-auto px-4 py-1">
          <hlm-field>
            <label hlmFieldLabel>Company name</label>
            <input hlmInput #name type="text" [value]="customer()" />
          </hlm-field>
          <hlm-field>
            <label hlmFieldLabel>Billing email</label>
            <input hlmInput type="email" value="billing&#64;helios.example" />
            <p hlmFieldDescription>Invoices go here.</p>
          </hlm-field>
        </hlm-field-group>
        <hlm-sheet-footer>
          <button hlmBtn type="button" (click)="customer.set(name.value); ctx.close()">Save changes</button>
          <button hlmBtn variant="outline" type="button" hlmSheetClose>Cancel</button>
        </hlm-sheet-footer>
      </hlm-sheet-content>
    </hlm-sheet>
  `,
})
export class SheetDemo {
  protected readonly customer = signal('Helios Freight');
}
