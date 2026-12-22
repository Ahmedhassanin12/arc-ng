import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAvatarImports } from '@arc-ng/ui';

@Component({
  selector: 'app-avatar-initials-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAvatarImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-avatar role="img" aria-label="Maya Patel"><span hlmAvatarFallback>MP</span></hlm-avatar>
  `,
})
export class AvatarInitialsExample {}
