import { Directive, input } from '@angular/core';
import { BrnTabsTrigger } from '@spartan-ng/brain/tabs';
import { classes } from '@arc-ng/ui/utils';

@Directive({
  selector: '[hlmTabsTrigger]',
  exportAs: 'hlmTabsTrigger',
  hostDirectives: [
    { directive: BrnTabsTrigger, inputs: ['brnTabsTrigger: hlmTabsTrigger', 'disabled'] },
  ],
  host: {
    'data-slot': 'tabs-trigger',
  },
})
export class HlmTabsTrigger {
  public readonly triggerFor = input.required<string>({ alias: 'hlmTabsTrigger' });
  constructor() {
    classes(() => [
      `cursor-pointer gap-1.5 rounded-sm px-3 py-1 text-sm font-medium [&_ng-icon:not([class*='text-'])]:text-[length:--spacing(4)] outline-none focus-visible:ring-ring text-muted-foreground hover:text-foreground active:bg-hover pointer-coarse:min-h-11 relative z-10 inline-flex h-full flex-1 items-center justify-center whitespace-nowrap transition-colors duration-(--duration-fast) ease-standard group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 [&_ng-icon]:pointer-events-none [&_ng-icon]:shrink-0`,
      'group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent',
      'data-active:bg-accent data-active:text-foreground group-data-[gliding=true]/tabs-list:data-active:bg-transparent',
      'after:bg-foreground after:absolute after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-end-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100 group-data-[gliding=true]/tabs-list:after:opacity-0 after:duration-(--duration-fast)',
    ]);
  }
}
