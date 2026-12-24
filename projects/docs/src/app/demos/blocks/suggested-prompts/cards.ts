import { ChangeDetectionStrategy, Component } from '@angular/core';
import { lucideGitCompareArrows, lucidePhone, lucideTrendingUp, lucideUserX } from '@ng-icons/lucide';
import { DemoSuggestedPrompts, type SuggestedPrompt } from '../../demo-suggested-prompts';

const IDEAS: readonly SuggestedPrompt[] = [
  { id: '1', topic: 'numbers', title: 'Explain a change', prompt: 'Why did churn go up in December?', icon: lucideTrendingUp },
  { id: '2', topic: 'numbers', title: 'Compare periods', prompt: 'Compare signups with last month.', icon: lucideGitCompareArrows },
  { id: '3', topic: 'people', title: 'Find quiet customers', prompt: 'Who has not signed in for 30 days?', icon: lucideUserX },
  { id: '4', topic: 'people', title: 'Prepare a call', prompt: 'What should I know about Helios Freight?', icon: lucidePhone },
];

@Component({
  selector: 'app-suggested-prompts-cards-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoSuggestedPrompts],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-suggested-prompts title="What do you want to know?" description="Ask about your customers and revenue." [prompts]="ideas" />
  `,
})
export class SuggestedPromptsCardsExample {
  protected readonly ideas = IDEAS;
}
