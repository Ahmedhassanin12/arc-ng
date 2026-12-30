import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAvatarImports } from '@arc-ng/ui';

@Component({
  selector: 'app-avatar-picture-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAvatarImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex gap-3">
      <hlm-avatar size="lg">
        <img hlmAvatarImage src="/people/maya.svg" alt="Maya Patel" />
        <span hlmAvatarFallback>MP</span>
      </hlm-avatar>
      <hlm-avatar size="lg">
        <img hlmAvatarImage src="/people/liam.svg" alt="Liam Chen" />
        <span hlmAvatarFallback>LC</span>
      </hlm-avatar>
    </div>
  `,
})
export class AvatarPictureExample {}
