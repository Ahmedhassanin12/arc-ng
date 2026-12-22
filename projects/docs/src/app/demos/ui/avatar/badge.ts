import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAvatarImports } from '@arc-ng/ui';

@Component({
  selector: 'app-avatar-badge-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAvatarImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-avatar size="lg" role="img" aria-label="Hannah Brooks, online">
      <span hlmAvatarFallback>HB</span>
      <hlm-avatar-badge class="bg-success" />
    </hlm-avatar>
  `,
})
export class AvatarBadgeExample {}
