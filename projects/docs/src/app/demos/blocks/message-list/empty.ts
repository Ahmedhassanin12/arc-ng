import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcMessageList } from '@arc-ng/blocks';

@Component({
  selector: 'app-message-list-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcMessageList],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <arc-message-list class="h-64 rounded-lg border border-border bg-card" [messages]="[]" emptyTitle="Ask about your invoices" emptyDescription="For example, which ones are overdue." />
  `,
})
export class MessageListEmptyExample {}
