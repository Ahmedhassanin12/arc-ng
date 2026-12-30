import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPromptInput, type PromptSubmission } from '@arc-ng/blocks';
import { DemoChatPanel, type ChatMessage } from '../../demo-chat-panel';

const MESSAGES: readonly ChatMessage[] = [
  { id: '1', role: 'user', content: 'Which customers left in December?' },
  { id: '2', role: 'assistant', content: 'Six, all on Starter. This query lists them:\n```sql\nselect name from customers\nwhere left_at >= \'2026-12-01\';\n```' },
];

@Component({
  selector: 'app-chat-panel-conversation-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoChatPanel, ArcPromptInput],
  host: { class: 'block h-140 min-w-0' },
  template: `
    <app-demo-chat-panel title="Ask your data" description="Customers and invoices" [messages]="messages()">
      <arc-prompt-input chatComposer placeholder="Ask a question" (send)="ask($event)" />
    </app-demo-chat-panel>
  `,
})
export class ChatPanelConversationExample {
  protected readonly messages = signal(MESSAGES);

  /** No model is behind this example, so it shows the question and says so. */
  protected ask({ text }: PromptSubmission): void {
    this.messages.update((all) => [
      ...all,
      { id: `q${all.length}`, role: 'user', content: text },
      { id: `a${all.length}`, role: 'assistant', content: 'This example has no model behind it. In your app, the reply appears here.' },
    ]);
  }
}
