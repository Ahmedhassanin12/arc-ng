import { Directive } from '@angular/core';
import { HlmInput } from '@arc-ng/ui/input';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: 'input[hlmInputGroupInput]',
  exportAs: 'hlmInputGroupInput',
  hostDirectives: [HlmInput],
  host: { 'data-slot': 'input-group-control' },
})
export class HlmInputGroupInput {
  constructor() {
    classes(
      () =>
        `rounded-none border-0 bg-transparent ring-0 focus-visible:ring-0 data-[matches-spartan-invalid=true]:ring-0 flex-1`,
    );
  }
}
