import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmBadgeImports } from '@arc-ng/ui';

@Component({
  selector: 'app-badge-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <span hlmBadge>Current plan</span>
  `,
})
export class BadgeDefaultExample {}
