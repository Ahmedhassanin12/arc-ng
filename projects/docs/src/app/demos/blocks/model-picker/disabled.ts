import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { simpleClaude } from '@ng-icons/simple-icons';
import { DemoModelPicker, type ModelOption } from '../../demo-model-picker';

@Component({
  selector: 'app-model-picker-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoModelPicker],
  host: { class: 'block text-center' },
  template: `
    <app-demo-model-picker [models]="models()" [disabled]="true" />
  `,
})
export class ModelPickerDisabledExample {
  protected readonly models = signal<readonly ModelOption[]>([{ id: 'claude', name: 'Claude Sonnet', icon: simpleClaude }]);
}
