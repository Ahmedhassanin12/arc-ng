import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { simpleClaude, simpleGooglegemini } from '@ng-icons/simple-icons';
import { DemoModelPicker, type ModelOption } from '../../demo-model-picker';

@Component({
  selector: 'app-model-picker-short-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoModelPicker],
  host: { class: 'block text-center' },
  template: `
    <app-demo-model-picker [models]="models" [(modelId)]="chosen" />
  `,
})
export class ModelPickerShortExample {
  protected readonly chosen = signal<string | null>(null);
  protected readonly models: readonly ModelOption[] = [
    { id: 'claude', name: 'Claude', icon: simpleClaude },
    { id: 'gemini', name: 'Gemini', icon: simpleGooglegemini },
  ];
}
