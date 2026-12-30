import { Directive } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmAvatarGroup],hlm-avatar-group',
  exportAs: 'hlmAvatarGroup',
  host: {
    'data-slot': 'avatar-group',
  },
})
export class HlmAvatarGroup {
  constructor() {
    classes(
      () =>
        '*:data-[slot=avatar]:ring-background group/avatar-group flex -space-x-1.5 has-data-[size=sm]:-space-x-0.5 [&_[data-slot=avatar-fallback]]:text-xs *:data-[slot=avatar]:ring-2',
    );
  }
}
