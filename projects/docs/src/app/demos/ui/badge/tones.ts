import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmBadgeImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBan, lucideCircleAlert, lucideCircleCheck, lucideCircleDashed, lucideTriangleAlert } from '@ng-icons/lucide';

@Component({
  selector: 'app-badge-tones-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports, NgIcon],
  providers: [provideIcons({ lucideBan, lucideCircleAlert, lucideCircleCheck, lucideCircleDashed, lucideTriangleAlert })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap justify-center gap-3">
      <span hlmBadge class="bg-success-soft text-success"><ng-icon name="lucideCircleCheck" aria-hidden="true" />Active</span>
      <span hlmBadge class="bg-warning-soft text-warning"><ng-icon name="lucideTriangleAlert" aria-hidden="true" />Past due</span>
      <span hlmBadge variant="destructive"><ng-icon name="lucideCircleAlert" aria-hidden="true" />Failed</span>
      <span hlmBadge variant="secondary"><ng-icon name="lucideCircleDashed" aria-hidden="true" />Draft</span>
      <span hlmBadge variant="outline"><ng-icon name="lucideBan" aria-hidden="true" />Archived</span>
    </div>
  `,
})
export class BadgeTonesExample {}
