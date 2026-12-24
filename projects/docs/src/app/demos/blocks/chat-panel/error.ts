import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoChatPanel, type ChatMessage } from '../../demo-chat-panel';

@Component({
  selector: 'app-chat-panel-error-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoChatPanel],
  host: { class: 'block h-96 min-w-0' },
  template: `
    <app-demo-chat-panel title="Ask your data" [messages]="messages()" (retry)="answer()" />
  `,
})
export class ChatPanelErrorExample {
  protected readonly messages = signal<readonly ChatMessage[]>([
    { id: '1', role: 'user', content: 'Which customers left in December?' },
    { id: '2', role: 'assistant', content: '', status: 'error', error: 'The reply took too long. Try again.' },
  ]);

  protected answer(): void {
    this.messages.update(([question]) => [question, { id: '3', role: 'assistant', content: 'Six customers, all on Starter.' }]);
  }
}
