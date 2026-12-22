import { Directive } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmCommandEmpty]',
  exportAs: 'hlmCommandEmpty',
  host: {
    'data-slot': 'command-empty',
  },
})
export class HlmCommandEmpty {
  constructor() {
    classes(() => 'px-4 py-8 text-center text-sm text-muted-foreground');
  }
}
