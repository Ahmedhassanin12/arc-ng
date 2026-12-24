import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcMessageList, type ListMessage } from '@arc-ng/blocks';

@Component({
  selector: 'app-message-list-pending-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcMessageList],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <arc-message-list class="h-64 rounded-lg border border-border bg-card" [messages]="messages" [pending]="true" pendingLabel="Reading 12 invoices" />
  `,
})
export class MessageListPendingExample {
  protected readonly messages: readonly ListMessage[] = [{ id: '1', role: 'user', text: 'Which invoices are overdue?' }];
}
