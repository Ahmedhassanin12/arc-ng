import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';

@Component({
  selector: 'app-dropdown-menu-sides-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap justify-center gap-3">
      <button hlmBtn variant="outline" type="button" side="top" [hlmDropdownMenuTrigger]="menu">Above</button>
      <button hlmBtn variant="outline" type="button" side="bottom" [hlmDropdownMenuTrigger]="menu">Below</button>
      <button hlmBtn variant="outline" type="button" side="left" [hlmDropdownMenuTrigger]="menu">Before</button>
      <button hlmBtn variant="outline" type="button" side="right" [hlmDropdownMenuTrigger]="menu">After</button>
    </div>
    <ng-template #menu>
      <hlm-dropdown-menu class="w-36">
        <button hlmDropdownMenuItem type="button">Rename</button>
        <button hlmDropdownMenuItem type="button">Duplicate</button>
        <button hlmDropdownMenuItem type="button">Archive</button>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class DropdownMenuSidesExample {}
