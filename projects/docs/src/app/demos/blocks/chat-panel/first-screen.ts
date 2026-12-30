import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPromptInput, type PromptSubmission } from '@arc-ng/blocks';
import { DemoSuggestedPrompts, type SuggestedPrompt } from '../../demo-suggested-prompts';
import { DemoChatPanel, type ChatMessage } from '../../demo-chat-panel';

@Component({
  selector: 'app-chat-panel-first-screen-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoChatPanel, ArcPromptInput, DemoSuggestedPrompts],
  host: { class: 'block h-140 min-w-0' },
  template: `
    <app-demo-chat-panel title="Ask your data" [messages]="messages()">
      <app-demo-suggested-prompts chatEmpty title="What do you want to know?" [prompts]="ideas" (promptSelect)="draft.set($event.prompt)" />
      <arc-prompt-input chatComposer placeholder="Ask a question" [(value)]="draft" (send)="ask($event)" />
    </app-demo-chat-panel>
  `,
})
export class ChatPanelFirstScreenExample {
  protected readonly messages = signal<readonly ChatMessage[]>([]);
  protected readonly draft = signal('');
  protected readonly ideas: readonly SuggestedPrompt[] = [
    { id: '1', title: 'Explain a change', prompt: 'Why did churn go up in December?' },
    { id: '2', title: 'Find quiet customers', prompt: 'Who has not signed in for 30 days?' },
  ];

  /** No model is behind this example, so it shows the question and says so. */
  protected ask({ text }: PromptSubmission): void {
    this.messages.update((all) => [
      ...all,
      { id: `q${all.length}`, role: 'user', content: text },
      { id: `a${all.length}`, role: 'assistant', content: 'This example has no model behind it. In your app, the reply appears here.' },
    ]);
  }
}
