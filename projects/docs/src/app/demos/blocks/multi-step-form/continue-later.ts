import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoMultiStepForm, type MultiStepConfig } from '../../demo-multi-step-form';

const STEPS: readonly MultiStepConfig[] = [
  {
    id: 'workspace',
    title: 'Workspace',
    fields: [
      { id: 'name', label: 'Workspace name', type: 'text', placeholder: 'Northstar Labs', hint: 'Your team sees this name.', required: true, minLength: 3 },
      { id: 'size', label: 'Team size', type: 'select', required: true, options: [{ value: 'small', label: '1 to 10 people' }, { value: 'large', label: 'More than 10' }] },
    ],
  },
  { id: 'contact', title: 'Contact', fields: [{ id: 'email', label: 'Billing email', type: 'email', placeholder: 'billing@northstar.example', required: true }] },
];

@Component({
  selector: 'app-multi-step-form-continue-later-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoMultiStepForm],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-multi-step-form title="Create a workspace" [steps]="steps" [(activeStep)]="step" [(values)]="values" />
  `,
})
export class MultiStepFormContinueLaterExample {
  protected readonly steps = STEPS;
  protected readonly step = signal(1);
  protected readonly values = signal<Readonly<Record<string, string | boolean>>>({ name: 'Northstar Labs', size: 'small' });
}
