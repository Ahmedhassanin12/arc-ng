import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { lucideGitCompareArrows, lucidePhone, lucideTrendingUp, lucideUserX } from '@ng-icons/lucide';
import { DemoSuggestedPrompts, type SuggestedPrompt } from '../../demo-suggested-prompts';

const IDEAS: readonly SuggestedPrompt[] = [
  { id: '1', topic: 'numbers', title: 'Explain a change', prompt: 'Why did churn go up in December?', icon: lucideTrendingUp },
  { id: '2', topic: 'numbers', title: 'Compare periods', prompt: 'Compare signups with last month.', icon: lucideGitCompareArrows },
  { id: '3', topic: 'people', title: 'Find quiet customers', prompt: 'Who has not signed in for 30 days?', icon: lucideUserX },
  { id: '4', topic: 'people', title: 'Prepare a call', prompt: 'What should I know about Helios Freight?', icon: lucidePhone },
];

@Component({
  selector: 'app-suggested-prompts-topics-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoSuggestedPrompts],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-suggested-prompts [prompts]="ideas" [topics]="topics" [(topic)]="topic" />
  `,
})
export class SuggestedPromptsTopicsExample {
  protected readonly ideas = IDEAS;
  protected readonly topics = [
    { value: 'numbers', label: 'Numbers' },
    { value: 'people', label: 'People' },
  ];
  protected readonly topic = signal('all');
}
