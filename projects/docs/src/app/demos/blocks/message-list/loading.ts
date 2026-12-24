import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcMessageList } from '@arc-ng/blocks';

@Component({
  selector: 'app-message-list-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcMessageList],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <arc-message-list class="h-80 rounded-lg border border-border bg-card" [messages]="[]" [loading]="true" />
  `,
})
export class MessageListLoadingExample {}
