import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPromptInput } from '@arc-ng/blocks';

@Component({
  selector: 'app-prompt-input-replying-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPromptInput],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <arc-prompt-input placeholder="Ask a question" [status]="status()" (send)="status.set('streaming')" (stop)="status.set('ready')" />
  `,
})
export class PromptInputReplyingExample {
  protected readonly status = signal<'ready' | 'streaming'>('streaming');
}
