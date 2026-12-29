import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPromptInput } from '@arc-ng/blocks';
import { HlmButtonImports } from '@arc-ng/ui';
import { simpleClaude, simpleGooglegemini } from '@ng-icons/simple-icons';
import { DemoAgentSteps, type AgentStep } from '../../demo-agent-steps';
import { DemoChatPanel, type ChatMessage } from '../../demo-chat-panel';

@Component({
  selector: 'app-chat-panel-agent-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPromptInput, DemoAgentSteps, DemoChatPanel, HlmButtonImports],
  host: { class: 'mx-auto block h-200 max-w-2xl min-w-0' },
  template: `
    <app-demo-chat-panel title="Assistant" [agents]="agents" [(agentId)]="agentId" [messages]="messages">
      <ng-template #messageSteps>
        <app-demo-agent-steps appearance="plain" [steps]="steps()" (approve)="finish('Sent to 6 people')" (reject)="finish('Kept as a draft')" />
      </ng-template>
      <div chatComposer class="grid gap-2">
        <div class="flex flex-wrap gap-2">
          @for (idea of ideas; track idea) {
            <button hlmBtn variant="outline" size="sm" type="button" class="rounded-full font-normal" (click)="draft.set(idea)">{{ idea }}</button>
          }
        </div>
        <arc-prompt-input placeholder="Ask or give a task" [models]="models" [(value)]="draft" [(quote)]="quote" (send)="draft.set('')" />
      </div>
    </app-demo-chat-panel>
  `,
})
export class ChatPanelAgentExample {
  protected readonly agents = [
    { id: 'research', name: 'Research agent', description: 'Reads notes and writes reports' },
    { id: 'support', name: 'Support agent', description: 'Answers customers' },
  ];
  protected readonly agentId = signal<string | null>('research');
  protected readonly models = [
    { id: 'claude', name: 'Claude Sonnet', description: 'Everyday work', icon: simpleClaude },
    { id: 'gemini', name: 'Gemini', description: 'Long documents', icon: simpleGooglegemini },
  ];
  protected readonly ideas = ['What did we decide?', 'List the open risks'];
  protected readonly draft = signal('');
  protected readonly quote = signal<string | null>('The launch moves to the second week of January.');
  protected readonly messages: readonly ChatMessage[] = [
    { id: 'q', role: 'user', content: 'Write a report and send it to the team', context: [{ label: 'Project kickoff', meta: '16 Dec' }] },
    { id: 'a', role: 'assistant', content: 'The report is ready. It covers the decisions, the owners and the open risks.' },
  ];
  protected readonly steps = signal<readonly AgentStep[]>([
    { id: 'read', title: 'Read the meeting notes', status: 'done' },
    { id: 'write', title: 'Wrote the report', status: 'done', summary: '1 page' },
    { id: 'send', title: 'Send the email', status: 'approval', approveLabel: 'Send to 6 people', rejectLabel: 'Edit first' },
  ]);

  protected finish(summary: string): void {
    this.steps.update((all) => all.map((step) => (step.id === 'send' ? { ...step, status: 'done', summary } : step)));
  }
}
