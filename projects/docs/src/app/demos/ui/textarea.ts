import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmLabelImports, HlmTextareaImports } from '@arc-ng/ui';

@Component({
  selector: 'app-textarea-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmTextareaImports],
  template: `
    <div class="grid w-full max-w-sm gap-2">
      <label hlmLabel for="release-notes">Release notes</label>
      <textarea
        hlmTextarea
        id="release-notes"
        rows="4"
        placeholder="What changed for customers?"
      ></textarea>
    </div>
  `,
})
export class TextareaDemo {}
