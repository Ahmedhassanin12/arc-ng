import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { simpleClaude } from '@ng-icons/simple-icons';
import { ArcModelPicker, type ModelOption } from '@arc-ng/blocks';

@Component({
  selector: 'app-model-picker-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcModelPicker],
  host: { class: 'block text-center' },
  template: `
    <arc-model-picker [models]="models()" [disabled]="true" />
  `,
})
export class ModelPickerDisabledExample {
  protected readonly models = signal<readonly ModelOption[]>([{ id: 'claude', name: 'Claude Sonnet', icon: simpleClaude }]);
}
