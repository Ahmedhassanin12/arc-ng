import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmBadgeImports } from '@arc-ng/ui';

@Component({
  selector: 'app-badge-secondary-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <span hlmBadge variant="secondary">Draft</span>
  `,
})
export class BadgeSecondaryExample {}
