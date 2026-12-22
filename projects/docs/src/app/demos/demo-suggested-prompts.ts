import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ArcPromptInput } from '@arc-ng/blocks';
import { ArcSegmented, HlmButtonImports } from '@arc-ng/ui';
import { NgIcon } from '@ng-icons/core';
import { lucideGitCompareArrows, lucideGlobe, lucideNotebookPen, lucideTrendingUp, lucideUserX } from '@ng-icons/lucide';

const IDEAS = [
  { group: 'numbers', name: 'Explain a change', ask: 'Why did churn go up in December?', picture: lucideTrendingUp },
  { group: 'numbers', name: 'Compare periods', ask: 'Compare signups this month with last month.', picture: lucideGitCompareArrows },
  { group: 'people', name: 'Find quiet customers', ask: 'Which customers have not signed in for 30 days?', picture: lucideUserX },
  { group: 'writing', name: 'Write a summary', ask: 'Sum up this week for the Monday meeting.', picture: lucideNotebookPen },
];

/** Independently authored demo-only preview for the `suggested-prompts` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-suggested-prompts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPromptInput, ArcSegmented, HlmButtonImports, NgIcon],
  host: { class: 'block min-w-0' },
  template: `
    <section class="mx-auto grid max-w-2xl gap-6 py-4 text-center" aria-label="Demo suggestions">
      <div>
        <h2 class="text-figure font-semibold text-balance">What do you want to know, Maya?</h2>
        <p class="mt-2 text-base text-muted-foreground">Ask about your customers, revenue and plans.</p>
      </div>
      <arc-prompt-input class="text-start" placeholder="Ask a question or choose one below" [(value)]="draft" [tools]="tools" [(activeTools)]="activeTools" />
      <div>
        <arc-segmented [options]="groups" [(value)]="group" label="Kind of question" />
        <div class="mt-4 flex min-h-32 flex-wrap content-start justify-center gap-2 sm:min-h-20">
          @for (idea of ideas(); track idea.name) {
            <button hlmBtn variant="outline" type="button" class="rounded-full font-normal" [attr.aria-description]="idea.ask" (click)="draft.set(idea.ask)">
              <ng-icon [svg]="idea.picture" class="text-muted-foreground" aria-hidden="true" />
              {{ idea.name }}
            </button>
          }
        </div>
      </div>
    </section>
  `,
})
export class DemoSuggestedPrompts {
  protected readonly groups = [
    { value: 'all', label: 'All' },
    { value: 'numbers', label: 'Numbers' },
    { value: 'people', label: 'People' },
    { value: 'writing', label: 'Writing' },
  ];
  protected readonly group = signal<string | undefined>('all');
  protected readonly tools = [{ id: 'web', label: 'Search the web', icon: lucideGlobe }];
  protected readonly activeTools = signal<readonly string[]>([]);
  protected readonly draft = signal('');
  protected readonly ideas = computed(() => IDEAS.filter((idea) => this.group() === 'all' || idea.group === this.group()));
}
