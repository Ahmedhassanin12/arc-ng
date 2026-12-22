import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAvatarImports } from '@arc-ng/ui';

@Component({
  selector: 'app-avatar-with-name-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAvatarImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex items-center gap-3 text-sm">
      <hlm-avatar size="lg" aria-hidden="true"><span hlmAvatarFallback>MP</span></hlm-avatar>
      <div>
        <p class="font-medium">Maya Patel</p>
        <p class="text-muted-foreground">Owner</p>
      </div>
    </div>
  `,
})
export class AvatarWithNameExample {}
