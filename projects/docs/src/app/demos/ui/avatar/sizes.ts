import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAvatarImports } from '@arc-ng/ui';

@Component({
  selector: 'app-avatar-sizes-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAvatarImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex items-center gap-4">
      <hlm-avatar size="sm" role="img" aria-label="Liam Chen, small"><span hlmAvatarFallback>LC</span></hlm-avatar>
      <hlm-avatar role="img" aria-label="Liam Chen"><span hlmAvatarFallback>LC</span></hlm-avatar>
      <hlm-avatar size="lg" role="img" aria-label="Liam Chen, large"><span hlmAvatarFallback>LC</span></hlm-avatar>
    </div>
  `,
})
export class AvatarSizesExample {}
