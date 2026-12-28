import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports, HlmCollapsibleImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown } from '@ng-icons/lucide';

@Component({
  selector: 'app-collapsible-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCollapsibleImports, NgIcon],
  providers: [provideIcons({ lucideChevronDown })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div hlmCollapsible class="w-full max-w-sm rounded-lg border border-border bg-card text-sm shadow-panel" [(expanded)]="open">
      <div class="flex items-center justify-between gap-4 p-4">
        <div>
          <p class="font-medium">Deployment 318</p>
          <p class="text-muted-foreground">Finished in 1 min 42 s</p>
        </div>
        <button hlmBtn variant="ghost" size="sm" hlmCollapsibleTrigger>
          {{ open() ? 'Hide steps' : 'Show steps' }}
          <ng-icon name="lucideChevronDown" aria-hidden="true" class="transition-transform duration-(--duration-fast)" [class.rotate-180]="open()" />
        </button>
      </div>
      <ol hlmCollapsibleContent class="divide-y divide-border border-t border-border px-4">
        @for (step of steps; track step.name) {
          <li class="flex justify-between gap-4 py-3">{{ step.name }} <span class="text-muted-foreground tabular-nums">{{ step.time }}</span></li>
        }
      </ol>
    </div>
  `,
})
export class CollapsibleDemo {
  protected readonly open = signal(true);
  protected readonly steps = [
    { name: 'Install packages', time: '38 s' },
    { name: 'Run tests', time: '41 s' },
    { name: 'Publish', time: '23 s' },
  ];
}
