import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmBadgeImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideCircleCheck, lucideClock } from '@ng-icons/lucide';

@Component({
  selector: 'app-badge-status-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports, NgIcon],
  providers: [provideIcons({ lucideCircleAlert, lucideCircleCheck, lucideClock })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap justify-center gap-3">
      <span hlmBadge variant="outline">
        <ng-icon name="lucideCircleCheck" class="text-success" aria-hidden="true" />
        Paid
      </span>
      <span hlmBadge variant="outline">
        <ng-icon name="lucideClock" class="text-warning" aria-hidden="true" />
        Due in 3 days
      </span>
      <span hlmBadge variant="outline">
        <ng-icon name="lucideCircleAlert" class="text-danger" aria-hidden="true" />
        Payment failed
      </span>
    </div>
  `,
})
export class BadgeStatusExample {}
