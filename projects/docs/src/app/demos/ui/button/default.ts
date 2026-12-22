import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-button-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn type="button">Save changes</button>
  `,
})
export class ButtonDefaultExample {}
