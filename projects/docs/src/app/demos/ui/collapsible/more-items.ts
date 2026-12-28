import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports, HlmCollapsibleImports } from '@arc-ng/ui';

@Component({
  selector: 'app-collapsible-more-items-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCollapsibleImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div hlmCollapsible class="w-full max-w-xs text-sm" [(expanded)]="open">
      <ul class="divide-y divide-border">
        @for (file of files.slice(0, 2); track file) {
          <li class="py-2.5">{{ file }}</li>
        }
      </ul>
      <ul hlmCollapsibleContent class="divide-y divide-border border-t border-border">
        @for (file of files.slice(2); track file) {
          <li class="py-2.5">{{ file }}</li>
        }
      </ul>
      <button hlmBtn variant="outline" size="sm" class="mt-2" hlmCollapsibleTrigger>{{ open() ? 'Show fewer files' : 'Show 3 more files' }}</button>
    </div>
  `,
})
export class CollapsibleMoreItemsExample {
  protected readonly open = signal(false);
  protected readonly files = ['Contract.pdf', 'Price list.xlsx', 'Logo.svg', 'Floor plan.pdf', 'Notes.md'];
}
