import { Directive } from '@angular/core';
import { HlmLabel } from '@arc-ng/ui/label';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmFieldLabel],hlm-field-label',
  exportAs: 'hlmFieldLabel',
  hostDirectives: [HlmLabel],
  host: { 'data-slot': 'field-label' },
})
export class HlmFieldLabel {
  constructor() {
    classes(() => [
      'group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50',
      'has-[>[data-slot=field]]:border-border has-[>[data-slot=field]]:bg-card has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:cursor-pointer has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border *:data-[slot=field]:p-3',
      'has-[>[data-slot=field]]:hover:bg-hover has-[>[data-slot=field]]:has-data-checked:border-primary',
    ]);
  }
}
