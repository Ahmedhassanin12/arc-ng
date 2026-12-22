import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ArcPromptInput } from '@arc-ng/blocks';
import { ArcSegmented } from '@arc-ng/ui';

const IDEAS = [
  { group: 'numbers', name: 'Explain a change', ask: 'Why did churn go up in December?' },
  { group: 'numbers', name: 'Compare periods', ask: 'Compare signups this month with last month.' },
  { group: 'people', name: 'Find quiet customers', ask: 'Which customers have not signed in for 30 days?' },
  { group: 'writing', name: 'Write a summary', ask: 'Sum up this week for the Monday meeting.' },
];

/** Independently authored demo-only preview for the `suggested-prompts` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-suggested-prompts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPromptInput, ArcSegmented],
  host: { class: 'block min-w-0' },
  template: `
    <section class="mx-auto max-w-2xl" aria-label="Demo suggestions">
      <h2 class="text-xl font-semibold">What do you want to know, Maya?</h2>
      <arc-segmented class="mt-4" [options]="groups" [(value)]="group" label="Kind of question" />
      <div class="mt-4 min-h-96 sm:min-h-48">
        <div class="divide-y rounded-lg border bg-card">
          @for (idea of ideas(); track idea.name) {
            <button
              type="button"
              class="flex w-full flex-col gap-x-4 px-4 py-3 text-start text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:flex-row"
              (click)="draft.set(idea.ask)"
            >
              <span class="w-44 shrink-0 font-medium">{{ idea.name }}</span>
              <span class="text-muted-foreground">{{ idea.ask }}</span>
            </button>
          }
        </div>
      </div>
      <arc-prompt-input class="mt-4" [(value)]="draft" [allowAttachments]="false" hint="Choose a suggestion to put it in the field." />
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
  protected readonly draft = signal('');
  protected readonly ideas = computed(() => IDEAS.filter((idea) => this.group() === 'all' || idea.group === this.group()));
}
