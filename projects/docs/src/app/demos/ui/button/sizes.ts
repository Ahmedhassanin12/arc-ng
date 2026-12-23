import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-button-sizes-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap items-center justify-center gap-3">
      <button hlmBtn variant="outline" size="xs" type="button">Extra small</button>
      <button hlmBtn variant="outline" size="sm" type="button">Small</button>
      <button hlmBtn variant="outline" type="button">Default</button>
      <button hlmBtn variant="outline" size="lg" type="button">Large</button>
    </div>
  `,
})
export class ButtonSizesExample {}
