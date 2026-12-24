import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcMessageList, type ListMessage } from '@arc-ng/blocks';

const MESSAGES: readonly ListMessage[] = [
  { id: '1', role: 'user', text: 'Which plan do most new customers choose?' },
  {
    id: '2',
    role: 'assistant',
    text: 'Growth. In December, 58 of 91 new customers chose it, followed by Starter with 27 and Business with 6.',
    reasoning: { seconds: 4, text: 'Counted the first plan of every customer who signed up in December.' },
    sources: [{ title: 'December signups' }, { title: 'plan-changes.csv' }],
  },
];

@Component({
  selector: 'app-message-list-sources-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcMessageList],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <arc-message-list class="h-88 rounded-lg border border-border bg-card" [messages]="messages" />
  `,
})
export class MessageListSourcesExample {
  protected readonly messages = MESSAGES;
}
