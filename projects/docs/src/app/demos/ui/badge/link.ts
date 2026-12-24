import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmBadgeImports } from '@arc-ng/ui';

@Component({
  selector: 'app-badge-link-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap items-center justify-center gap-3">
      <a hlmBadge variant="outline" href="https://semver.org" target="_blank" rel="noopener">Version 2.4.1</a>
      <a hlmBadge variant="link" href="https://semver.org" target="_blank" rel="noopener">What changed</a>
    </div>
  `,
})
export class BadgeLinkExample {}
