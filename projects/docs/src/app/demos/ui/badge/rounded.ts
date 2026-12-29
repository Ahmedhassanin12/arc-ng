import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmBadgeImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideClock, lucidePause } from '@ng-icons/lucide';

@Component({
  selector: 'app-badge-rounded-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports, NgIcon],
  providers: [provideIcons({ lucideClock, lucidePause })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap justify-center gap-2">
      <span hlmBadge shape="rounded" variant="success">Done</span>
      <span hlmBadge shape="rounded" variant="warning">
        <span class="size-1.5 rounded-full bg-current" aria-hidden="true"></span>Needs you
      </span>
      <span hlmBadge shape="rounded" variant="destructive-soft">Failed</span>
      <span hlmBadge shape="rounded" variant="secondary"><ng-icon name="lucideClock" aria-hidden="true" />Scheduled</span>
      <span hlmBadge shape="rounded" variant="secondary"><ng-icon name="lucidePause" aria-hidden="true" />Paused</span>
    </div>
  `,
})
export class BadgeRoundedExample {}
