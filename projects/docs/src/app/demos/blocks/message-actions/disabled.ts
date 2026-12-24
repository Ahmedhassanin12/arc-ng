import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoMessageActions } from '../../demo-message-actions';

@Component({
  selector: 'app-message-actions-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoMessageActions],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <p class="text-base/7">{{ reply }}</p>
    <app-demo-message-actions class="mt-2" [text]="reply" [disabled]="true" />
  `,
})
export class MessageActionsDisabledExample {
  protected readonly reply = 'Churn is 2.1%. All 6 customers who left were on Starter.';
}
