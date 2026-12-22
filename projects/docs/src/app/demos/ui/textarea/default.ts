import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmLabelImports, HlmTextareaImports } from '@arc-ng/ui';

@Component({
  selector: 'app-textarea-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmTextareaImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-sm gap-2">
      <label hlmLabel for="textarea-default">Message</label>
      <textarea hlmTextarea id="textarea-default" rows="3" placeholder="What should we know?"></textarea>
    </div>
  `,
})
export class TextareaDefaultExample {}
