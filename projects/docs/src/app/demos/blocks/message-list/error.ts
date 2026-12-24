import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcMessageList, type ListMessage } from '@arc-ng/blocks';

@Component({
  selector: 'app-message-list-error-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcMessageList],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <arc-message-list class="h-64 rounded-lg border border-border bg-card" [messages]="messages()" (retry)="answer()" />
  `,
})
export class MessageListErrorExample {
  protected readonly messages = signal<readonly ListMessage[]>([
    { id: '1', role: 'user', text: 'Which invoices are overdue?' },
    { id: '2', role: 'assistant', text: '', status: 'error', error: 'The connection was lost. Try again.' },
  ]);

  protected answer(): void {
    this.messages.update(([question]) => [question, { id: '3', role: 'assistant', text: 'Two: INV-2041 from Paperplane Studio and INV-2038 from Bramble Commerce.' }]);
  }
}
