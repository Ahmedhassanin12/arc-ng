import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { ArcPromptInput } from '@arc-ng/blocks';
import { ArcSegmented, HlmButtonImports, HlmSkeletonImports, type SegmentOption } from '@arc-ng/ui';
import { NgIcon } from '@ng-icons/core';
import { lucideGitCompareArrows, lucideGlobe, lucideNotebookPen, lucideTrendingUp, lucideUserX } from '@ng-icons/lucide';

export interface SuggestedPrompt {
  readonly id: string;
  readonly title: string;
  readonly prompt: string;
  readonly topic?: string;
  readonly icon?: string;
}

/** Independently authored demo-only preview for the `suggested-prompts` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-suggested-prompts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSegmented, HlmButtonImports, HlmSkeletonImports, NgIcon],
  host: { class: 'block min-w-0' },
  template: `
    <section class="mx-auto grid max-w-2xl gap-5 text-center" [attr.aria-label]="title() || 'Suggestions'">
      @if (title()) {
        <div>
          <h2 class="text-figure font-semibold text-balance">{{ title() }}</h2>
          @if (description()) {
            <p class="mt-2 text-base text-muted-foreground">{{ description() }}</p>
          }
        </div>
      }
      @if (topics().length) {
        <arc-segmented class="justify-self-center" [options]="tabs()" [(value)]="topic" label="Topic" />
      }
      <!-- Every topic keeps the room of the longest one. -->
      <div class="grid">
        @if (loading()) {
          <div [class]="arrangement()" role="status" aria-busy="true" aria-label="Loading suggestions">
            @for (line of [1, 2, 3, 4]; track line) {
              <hlm-skeleton [class]="layout() === 'chips' ? 'h-9 w-40 rounded-full' : 'h-19 rounded-lg'" />
            }
          </div>
        } @else {
          @for (group of rooms(); track group.id) {
            <div class="[grid-area:1/1]" [class]="arrangement()" [class.invisible]="group.id !== topic()" [attr.inert]="group.id === topic() ? null : ''">
              @for (item of group.prompts; track item.id) {
                @if (layout() === 'chips') {
                  <button hlmBtn variant="outline" type="button" class="rounded-full font-normal" [disabled]="disabled()" [attr.aria-description]="item.prompt" (click)="promptSelect.emit(item)">
                    @if (item.icon) {
                      <ng-icon [svg]="item.icon" class="icon-muted-foreground" aria-hidden="true" />
                    }
                    {{ item.title }}
                  </button>
                } @else {
                  <button
                    type="button"
                    class="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-card p-4 text-start text-sm shadow-panel transition-colors duration-(--duration-fast) outline-none hover:bg-hover active:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-50"
                    [disabled]="disabled()"
                    (click)="promptSelect.emit(item)"
                  >
                    @if (item.icon) {
                      <ng-icon [svg]="item.icon" class="mt-0.5 icon-4 shrink-0 icon-muted-foreground" aria-hidden="true" />
                    }
                    <span>
                      <span class="block font-medium">{{ item.title }}</span>
                      <span class="text-muted-foreground">{{ item.prompt }}</span>
                    </span>
                  </button>
                }
              } @empty {
                <p class="col-span-full py-4 text-sm text-muted-foreground">{{ emptyLabel() }}</p>
              }
            </div>
          }
        }
      </div>
    </section>
  `,
})
export class DemoSuggestedPrompts {
  /** Greeting or question at the top. */
  readonly title = input('What do you want to know?');
  /** Supporting text under the title. */
  readonly description = input<string>();
  /** Prompts to offer. */
  readonly prompts = input.required<readonly SuggestedPrompt[]>();
  /** Cards with the full prompt, or small chips. */
  readonly layout = input<'grid' | 'chips'>('grid');
  /** Topics to filter by, after "All". */
  readonly topics = input<SegmentOption<string>[]>([]);
  /** Turns off every prompt. */
  readonly disabled = input(false);
  /** Placeholders while prompts load. */
  readonly loading = input(false);
  /** Text shown when there is nothing to offer. */
  readonly emptyLabel = input('No suggestions here. Write your own question below.');
  /** Chosen topic, or `all`. */
  readonly topic = model('all');

  /** Emits the chosen prompt. */
  readonly promptSelect = output<SuggestedPrompt>();

  protected readonly tabs = computed(() => [{ value: 'all', label: 'All' }, ...this.topics()]);
  protected readonly rooms = computed(() =>
    this.tabs().map(({ value }) => ({ id: value, prompts: this.prompts().filter((item) => value === 'all' || item.topic === value) })),
  );
  protected readonly arrangement = computed(() =>
    this.layout() === 'chips' ? 'flex flex-wrap content-start justify-center gap-2' : 'grid content-start gap-3 sm:grid-cols-2',
  );
}

const IDEAS: readonly SuggestedPrompt[] = [
  { id: 'change', topic: 'numbers', title: 'Explain a change', prompt: 'Why did churn go up in December?', icon: lucideTrendingUp },
  { id: 'compare', topic: 'numbers', title: 'Compare periods', prompt: 'Compare signups this month with last month.', icon: lucideGitCompareArrows },
  { id: 'quiet', topic: 'people', title: 'Find quiet customers', prompt: 'Which customers have not signed in for 30 days?', icon: lucideUserX },
  { id: 'summary', topic: 'writing', title: 'Write a summary', prompt: 'Sum up this week for the Monday meeting.', icon: lucideNotebookPen },
];

/** The suggestions under a question field, as the first screen of an assistant. */
@Component({
  selector: 'app-demo-ask-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPromptInput, DemoSuggestedPrompts],
  host: { class: 'mx-auto grid max-w-2xl min-w-0 gap-6 py-4' },
  template: `
    <div class="text-center">
      <h2 class="text-figure font-semibold text-balance">What do you want to know, Maya?</h2>
      <p class="mt-2 text-base text-muted-foreground">Ask about your customers, revenue and plans.</p>
    </div>
    <arc-prompt-input placeholder="Ask a question or choose one below" [(value)]="draft" [tools]="tools" [(activeTools)]="activeTools" />
    <app-demo-suggested-prompts title="" layout="chips" [prompts]="ideas" [topics]="topics" (promptSelect)="draft.set($event.prompt)" />
  `,
})
export class DemoAskScreen {
  protected readonly ideas = IDEAS;
  protected readonly topics = [
    { value: 'numbers', label: 'Numbers' },
    { value: 'people', label: 'People' },
    { value: 'writing', label: 'Writing' },
  ];
  protected readonly tools = [{ id: 'web', label: 'Search the web', icon: lucideGlobe }];
  protected readonly activeTools = signal<readonly string[]>([]);
  protected readonly draft = signal('');
}
