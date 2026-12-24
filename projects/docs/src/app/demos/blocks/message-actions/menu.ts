import { ChangeDetectionStrategy, Component } from '@angular/core';
import { lucideFilePlus, lucideSend } from '@ng-icons/lucide';
import { DemoMessageActions, type MessageMenuAction } from '../../demo-message-actions';

@Component({
  selector: 'app-message-actions-menu-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoMessageActions],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <p class="text-base/7">{{ reply }}</p>
    <app-demo-message-actions class="mt-2" [text]="reply" [menuActions]="actions" />
  `,
})
export class MessageActionsMenuExample {
  protected readonly reply = 'Churn is 2.1%. All 6 customers who left were on Starter.';
  protected readonly actions: readonly MessageMenuAction[] = [
    { id: 'report', label: 'Add to the report', icon: lucideFilePlus },
    { id: 'share', label: 'Send to a colleague', icon: lucideSend },
  ];
}
