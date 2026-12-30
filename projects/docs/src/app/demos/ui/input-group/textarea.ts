import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmInputGroupImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-group-textarea-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputGroupImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-input-group class="w-full max-w-sm">
      <textarea
        hlmInputGroupTextarea
        #field
        rows="3"
        maxlength="280"
        placeholder="Write a note for your team"
        aria-label="Note"
        aria-describedby="input-group-count"
        (input)="text.set(field.value)"
      ></textarea>
      <hlm-input-group-addon align="block-end">
        <span id="input-group-count" class="tabular-nums">{{ text().length }} of 280</span>
        <button hlmInputGroupButton variant="default" size="sm" type="button" class="ms-auto" [disabled]="!text().trim()">
          Post note
        </button>
      </hlm-input-group-addon>
    </hlm-input-group>
  `,
})
export class InputGroupTextareaExample {
  protected readonly text = signal('');
}
