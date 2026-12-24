import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoSuggestedPrompts } from '../../demo-suggested-prompts';

@Component({
  selector: 'app-suggested-prompts-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoSuggestedPrompts],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-suggested-prompts [prompts]="[]" [loading]="true" />
  `,
})
export class SuggestedPromptsLoadingExample {}
