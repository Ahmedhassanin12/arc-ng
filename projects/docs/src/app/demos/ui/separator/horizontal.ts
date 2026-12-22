import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSeparatorImports } from '@arc-ng/ui';

@Component({
  selector: 'app-separator-horizontal-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSeparatorImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="w-full max-w-xs text-sm">
      <p class="font-medium">Northstar Labs</p>
      <p class="text-muted-foreground">Customer since March 2024</p>
      <hlm-separator class="my-4" />
      <p>Next invoice on 1 February</p>
    </div>
  `,
})
export class SeparatorHorizontalExample {}
