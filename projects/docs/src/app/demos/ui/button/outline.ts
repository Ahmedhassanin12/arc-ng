import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-button-outline-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="outline" type="button">Export CSV</button>
  `,
})
export class ButtonOutlineExample {}
