import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmCollapsibleImports } from '@arc-ng/ui';

@Component({
  selector: 'app-collapsible-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCollapsibleImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div hlmCollapsible class="grid w-full max-w-xs justify-items-start gap-2 text-sm" [disabled]="true">
      <button hlmBtn variant="outline" size="sm" hlmCollapsibleTrigger>Show changes</button>
      <p class="text-muted-foreground">Nothing has changed since the last version.</p>
      <div hlmCollapsibleContent></div>
    </div>
  `,
})
export class CollapsibleDisabledExample {}
