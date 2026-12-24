import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPromptInput, type PromptAttachment } from '@arc-ng/blocks';

@Component({
  selector: 'app-prompt-input-attachments-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPromptInput],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <arc-prompt-input placeholder="Ask about these files" accept=".csv,.pdf" [maxFiles]="3" [maxSizeMb]="10" [(attachments)]="files" />
  `,
})
export class PromptInputAttachmentsExample {
  protected readonly files = signal<readonly PromptAttachment[]>([
    { id: '1', name: 'customers-december.csv', sizeBytes: 184_320 },
    { id: '2', name: 'pricing-2027.pdf', sizeBytes: 1_240_000 },
  ]);
}
