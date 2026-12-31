import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPromptInput } from '@arc-ng/blocks';

@Component({
  selector: 'app-prompt-input-suggestions-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPromptInput],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <arc-prompt-input
      placeholder="Ask about your customers"
      [allowAttachments]="false"
      [suggestions]="suggestions"
      [contextUsage]="{ used: 8200, limit: 32000 }"
      [(value)]="draft"
    />
  `,
})
export class PromptInputSuggestionsExample {
  protected readonly draft = signal('');
  protected readonly suggestions = ['Who left this month?', 'Compare plans by revenue', 'Write a welcome email'];
}
