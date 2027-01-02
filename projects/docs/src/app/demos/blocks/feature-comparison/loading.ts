import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoFeatureComparison } from '../../demo-feature-comparison';

@Component({
  selector: 'app-feature-comparison-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoFeatureComparison],
  host: { class: 'mx-auto block max-w-4xl min-w-0' },
  template: `
    <app-demo-feature-comparison [plans]="[]" [features]="[]" [loading]="true" />
  `,
})
export class FeatureComparisonLoadingExample {}
