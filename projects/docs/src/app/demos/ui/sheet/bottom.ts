import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmSheetImports } from '@arc-ng/ui';

@Component({
  selector: 'app-sheet-bottom-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmSheetImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-sheet side="bottom">
      <button hlmBtn variant="outline" type="button" hlmSheetTrigger>Share report</button>
      <hlm-sheet-content *hlmSheetPortal>
        <hlm-sheet-header>
          <h2 hlmSheetTitle>Share “January revenue”</h2>
          <p hlmSheetDescription>Only people at Northstar Labs can open the link.</p>
        </hlm-sheet-header>
        <hlm-sheet-footer class="sm:flex-row">
          <button hlmBtn type="button" hlmSheetClose>Copy link</button>
          <button hlmBtn variant="outline" type="button" hlmSheetClose>Send by email</button>
        </hlm-sheet-footer>
      </hlm-sheet-content>
    </hlm-sheet>
  `,
})
export class SheetBottomExample {}
