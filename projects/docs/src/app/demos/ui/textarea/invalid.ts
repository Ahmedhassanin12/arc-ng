import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmLabelImports, HlmTextareaImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert } from '@ng-icons/lucide';

@Component({
  selector: 'app-textarea-invalid-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmTextareaImports, NgIcon],
  providers: [provideIcons({ lucideCircleAlert })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-sm gap-2">
      <label hlmLabel for="textarea-invalid">Reason for the refund</label>
      <textarea hlmTextarea id="textarea-invalid" rows="3" aria-invalid="true" aria-describedby="textarea-invalid-text"></textarea>
      <p id="textarea-invalid-text" class="flex items-center gap-1.5 text-sm text-danger">
        <ng-icon name="lucideCircleAlert" class="icon-4 shrink-0" aria-hidden="true" />
        Add a reason, so the customer knows why.
      </p>
    </div>
  `,
})
export class TextareaInvalidExample {}
