import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmLabelImports, HlmTextareaImports } from '@arc-ng/ui';

@Component({
  selector: 'app-textarea-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmTextareaImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-sm gap-2">
      <label hlmLabel for="textarea-disabled">Internal note</label>
      <textarea hlmTextarea id="textarea-disabled" rows="3" disabled>Locked while the invoice is under review.</textarea>
    </div>
  `,
})
export class TextareaDisabledExample {}
