import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-button-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports],
  template: `
    <div class="flex flex-wrap items-center gap-2">
      <button hlmBtn type="button">Save changes</button>
      <button hlmBtn variant="outline" type="button">Export CSV</button>
      <button hlmBtn variant="secondary" type="button">Duplicate</button>
      <button hlmBtn variant="ghost" type="button">Cancel</button>
      <button hlmBtn variant="destructive" type="button">Delete project</button>
    </div>
  `,
})
export class ButtonDemo {}
