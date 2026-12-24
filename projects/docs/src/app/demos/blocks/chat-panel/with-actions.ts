import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcPromptInput } from '@arc-ng/blocks';
import { DemoAgentSteps, type AgentStep } from '../../demo-agent-steps';
import { DemoMessageActions } from '../../demo-message-actions';
import { DemoChatPanel, type ChatMessage } from '../../demo-chat-panel';

const MESSAGES: readonly ChatMessage[] = [
  { id: '1', role: 'user', content: 'Which customers left in December?' },
  { id: '2', role: 'assistant', content: 'Six, all on Starter. This query lists them:\n```sql\nselect name from customers\nwhere left_at >= \'2026-12-01\';\n```' },
];

@Component({
  selector: 'app-chat-panel-with-actions-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoChatPanel, ArcPromptInput, DemoAgentSteps, DemoMessageActions],
  host: { class: 'block h-160 min-w-0' },
  template: `
    <app-demo-chat-panel title="Ask your data" [messages]="messages">
      <ng-template #messageSteps><app-demo-agent-steps [steps]="steps" /></ng-template>
      <ng-template #messageFooter let-message><app-demo-message-actions [text]="message.content" /></ng-template>
      <arc-prompt-input chatComposer placeholder="Ask a question" />
    </app-demo-chat-panel>
  `,
})
export class ChatPanelWithActionsExample {
  protected readonly messages = MESSAGES;
  protected readonly steps: readonly AgentStep[] = [
    { id: '1', title: 'Read the customers table', status: 'done', durationMs: 600 },
    { id: '2', title: 'Count who left', status: 'done', durationMs: 300 },
  ];
}
