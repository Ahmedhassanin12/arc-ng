import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCheckboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-checkbox-colours-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCheckboxImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid gap-x-10 gap-y-3 text-sm sm:grid-cols-2">
      <label class="flex items-center gap-2 pointer-coarse:min-h-11"><hlm-checkbox [checked]="true" /> Send a copy to me</label>
      <label class="flex items-center gap-2 pointer-coarse:min-h-11"><hlm-checkbox tone="success" [checked]="true" /> Payment received</label>
      <label class="flex items-center gap-2 pointer-coarse:min-h-11"><hlm-checkbox tone="warning" [checked]="true" /> Needs a second look</label>
      <label class="flex items-center gap-2 pointer-coarse:min-h-11"><hlm-checkbox tone="danger" [checked]="true" /> Also delete the files</label>
    </div>
  `,
})
export class CheckboxColoursExample {}
