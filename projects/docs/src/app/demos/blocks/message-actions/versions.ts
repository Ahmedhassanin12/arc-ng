import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoMessageActions } from '../../demo-message-actions';

@Component({
  selector: 'app-message-actions-versions-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoMessageActions],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <p class="min-h-14 text-base/7">{{ drafts[version() - 1] }}</p>
    <app-demo-message-actions class="mt-2" [text]="drafts[version() - 1]" [versionCount]="drafts.length" [(version)]="version" />
  `,
})
export class MessageActionsVersionsExample {
  protected readonly drafts = [
    'Churn rose to 2.1% because 6 customers on Starter did not renew.',
    'Churn is 2.1%. All 6 customers who left were on Starter, and 4 of them had not signed in for 30 days.',
  ];
  protected readonly version = signal(2);
}
