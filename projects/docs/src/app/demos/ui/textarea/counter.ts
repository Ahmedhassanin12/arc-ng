import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmLabelImports, HlmTextareaImports } from '@arc-ng/ui';

@Component({
  selector: 'app-textarea-counter-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmTextareaImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-sm gap-2">
      <label hlmLabel for="textarea-counter">Short description</label>
      <textarea
        hlmTextarea
        #field
        id="textarea-counter"
        rows="3"
        maxlength="160"
        aria-describedby="textarea-counter-text"
        (input)="length.set(field.value.length)"
      ></textarea>
      <p id="textarea-counter-text" class="text-end text-sm text-muted-foreground tabular-nums">{{ length() }} of 160</p>
    </div>
  `,
})
export class TextareaCounterExample {
  protected readonly length = signal(0);
}
