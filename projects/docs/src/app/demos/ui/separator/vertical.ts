import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSeparatorImports } from '@arc-ng/ui';

@Component({
  selector: 'app-separator-vertical-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSeparatorImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex h-5 items-center gap-4 text-sm">
      <span>14 members</span>
      <hlm-separator orientation="vertical" />
      <span>3 projects</span>
      <hlm-separator orientation="vertical" />
      <span>Frankfurt</span>
    </div>
  `,
})
export class SeparatorVerticalExample {}
