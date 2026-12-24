import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPromptInput } from '@arc-ng/blocks';
import { DemoSuggestedPrompts, type SuggestedPrompt } from '../../demo-suggested-prompts';
import { DemoChatPanel } from '../../demo-chat-panel';

@Component({
  selector: 'app-chat-panel-first-screen-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoChatPanel, ArcPromptInput, DemoSuggestedPrompts],
  host: { class: 'block h-140 min-w-0' },
  template: `
    <app-demo-chat-panel title="Ask your data" [messages]="[]">
      <app-demo-suggested-prompts chatEmpty title="What do you want to know?" [prompts]="ideas" (promptSelect)="draft.set($event.prompt)" />
      <arc-prompt-input chatComposer placeholder="Ask a question" [(value)]="draft" />
    </app-demo-chat-panel>
  `,
})
export class ChatPanelFirstScreenExample {
  protected readonly draft = signal('');
  protected readonly ideas: readonly SuggestedPrompt[] = [
    { id: '1', title: 'Explain a change', prompt: 'Why did churn go up in December?' },
    { id: '2', title: 'Find quiet customers', prompt: 'Who has not signed in for 30 days?' },
  ];
}
