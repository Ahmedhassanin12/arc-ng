import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAvatarImports } from '@arc-ng/ui';

@Component({
  selector: 'app-avatar-group-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAvatarImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-avatar-group role="img" aria-label="Maya Patel, Liam Chen, Hannah Brooks and 6 more">
      <hlm-avatar><span hlmAvatarFallback>MP</span></hlm-avatar>
      <hlm-avatar><span hlmAvatarFallback>LC</span></hlm-avatar>
      <hlm-avatar><span hlmAvatarFallback>HB</span></hlm-avatar>
      <hlm-avatar-group-count>+6</hlm-avatar-group-count>
    </hlm-avatar-group>
  `,
})
export class AvatarGroupExample {}
