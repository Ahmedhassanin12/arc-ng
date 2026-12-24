import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoChatPanel } from '../../demo-chat-panel';

@Component({
  selector: 'app-chat-panel-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoChatPanel],
  host: { class: 'block h-96 min-w-0' },
  template: `
    <app-demo-chat-panel title="Ask your data" [loading]="true" [messages]="[]" />
  `,
})
export class ChatPanelLoadingExample {}
