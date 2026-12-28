import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmBadgeImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideTriangleAlert } from '@ng-icons/lucide';

@Component({
  selector: 'app-badge-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports, NgIcon],
  providers: [provideIcons({ lucideCircleCheck, lucideTriangleAlert })],
  template: `
    <div class="flex flex-wrap gap-2">
      <span hlmBadge>Current plan</span>
      <span hlmBadge variant="secondary">Draft</span>
      <span hlmBadge variant="outline">3 seats</span>
      <span hlmBadge variant="success"><ng-icon name="lucideCircleCheck" aria-hidden="true" />Paid</span>
      <span hlmBadge variant="warning"><ng-icon name="lucideTriangleAlert" aria-hidden="true" />Past due</span>
    </div>
  `,
})
export class BadgeDemo {}
