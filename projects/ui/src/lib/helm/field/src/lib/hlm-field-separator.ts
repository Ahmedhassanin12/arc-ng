import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSeparator } from '@arc-ng/ui/separator';
import { classes } from '@arc-ng/ui/utils';

@Component({
  selector: 'hlm-field-separator',
  exportAs: 'hlmFieldSeparator',
  imports: [HlmSeparator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'field-separator' },
  template: `
    <hlm-separator class="data-horizontal:w-auto data-horizontal:flex-1" />
    <span data-slot="field-separator-content" class="text-muted-foreground empty:hidden"
      ><ng-content
    /></span>
    <hlm-separator class="data-horizontal:w-auto data-horizontal:flex-1" />
  `,
})
export class HlmFieldSeparator {
  constructor() {
    classes(() => 'flex items-center gap-3 text-sm');
  }
}
