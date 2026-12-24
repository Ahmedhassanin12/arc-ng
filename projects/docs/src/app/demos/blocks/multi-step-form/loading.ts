import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoMultiStepForm } from '../../demo-multi-step-form';

@Component({
  selector: 'app-multi-step-form-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoMultiStepForm],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <app-demo-multi-step-form title="Create a workspace" [steps]="[]" [loading]="true" />
  `,
})
export class MultiStepFormLoadingExample {}
