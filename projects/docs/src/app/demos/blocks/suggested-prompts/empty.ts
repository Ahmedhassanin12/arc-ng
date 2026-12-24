import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoSuggestedPrompts } from '../../demo-suggested-prompts';

@Component({
  selector: 'app-suggested-prompts-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoSuggestedPrompts],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-suggested-prompts [prompts]="[]" emptyLabel="No suggestions for this project. Write your own question below." />
  `,
})
export class SuggestedPromptsEmptyExample {}
