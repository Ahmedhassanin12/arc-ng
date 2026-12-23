import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmBadgeImports } from '@arc-ng/ui';

@Component({
  selector: 'app-badge-outline-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <span hlmBadge variant="outline">3 seats</span>
  `,
})
export class BadgeOutlineExample {}
