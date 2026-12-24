import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcPromptInput } from '@arc-ng/blocks';

@Component({
  selector: 'app-prompt-input-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPromptInput],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <arc-prompt-input placeholder="Ask a question" [disabled]="true" hint="You have used all questions of this month. They return on 1 January." />
  `,
})
export class PromptInputDisabledExample {}
