import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-button-secondary-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="secondary" type="button">Duplicate</button>
  `,
})
export class ButtonSecondaryExample {}
