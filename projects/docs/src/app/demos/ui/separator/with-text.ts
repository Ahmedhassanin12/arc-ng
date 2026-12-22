import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmSeparatorImports } from '@arc-ng/ui';

@Component({
  selector: 'app-separator-with-text-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmSeparatorImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-4">
      <button hlmBtn type="button">Continue with email</button>
      <div class="flex items-center gap-3 text-sm text-muted-foreground">
        <hlm-separator class="flex-1" />
        or
        <hlm-separator class="flex-1" />
      </div>
      <button hlmBtn variant="outline" type="button">Continue with GitHub</button>
    </div>
  `,
})
export class SeparatorWithTextExample {}
