import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmBadgeImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideInbox } from '@ng-icons/lucide';

@Component({
  selector: 'app-badge-count-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports, NgIcon],
  providers: [provideIcons({ lucideInbox })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <p class="flex w-48 items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-medium">
      <ng-icon name="lucideInbox" class="icon-4" aria-hidden="true" />
      Inbox
      <span hlmBadge class="ms-auto tabular-nums">12</span>
    </p>
  `,
})
export class BadgeCountExample {}
