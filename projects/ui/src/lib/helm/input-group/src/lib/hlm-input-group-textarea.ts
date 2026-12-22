import { Directive } from '@angular/core';
import { HlmTextarea } from '@arc-ng/ui/textarea';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: 'textarea[hlmInputGroupTextarea]',
  exportAs: 'hlmInputGroupTextarea',
  hostDirectives: [HlmTextarea],
  host: { 'data-slot': 'input-group-control' },
})
export class HlmInputGroupTextarea {
  constructor() {
    classes(
      () =>
        'rounded-none border-0 bg-transparent py-2 ring-0 focus-visible:ring-0 data-[matches-spartan-invalid=true]:ring-0 flex-1 resize-none',
    );
  }
}
