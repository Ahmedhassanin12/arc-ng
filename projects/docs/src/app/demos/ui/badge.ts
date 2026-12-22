import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmBadgeImports } from '@arc-ng/ui';

@Component({
  selector: 'app-badge-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports],
  template: `
    <div class="flex flex-wrap gap-2">
      <span hlmBadge>Current plan</span>
      <span hlmBadge variant="secondary">Draft</span>
      <span hlmBadge variant="outline">3 seats</span>
    </div>
  `,
})
export class BadgeDemo {}
