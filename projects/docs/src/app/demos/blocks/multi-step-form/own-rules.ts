import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoMultiStepForm, type MultiStepConfig } from '../../demo-multi-step-form';

@Component({
  selector: 'app-multi-step-form-own-rules-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoMultiStepForm],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-multi-step-form title="Choose a password" submitLabel="Save password" [steps]="steps" />
  `,
})
export class MultiStepFormOwnRulesExample {
  protected readonly steps: readonly MultiStepConfig[] = [
    {
      id: 'password',
      title: 'Password',
      fields: [
        { id: 'password', label: 'New password', type: 'password', hint: 'At least 12 characters.', required: true, minLength: 12 },
        { id: 'repeat', label: 'Repeat it', type: 'password', required: true, validator: (value, all) => (value === all['password'] ? null : 'The two passwords are different') },
      ],
    },
  ];
}
