import { Directive, ElementRef, inject, input } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';
import { cva, type VariantProps } from 'class-variance-authority';

const inputGroupAddonVariants = cva(
  "text-muted-foreground h-auto gap-2 py-1.5 text-sm font-medium group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>ng-icon:not([class*='text-'])]:text-[length:--spacing(4)] flex cursor-text items-center justify-center select-none",
  {
    variants: {
      align: {
        'inline-start': 'ps-2 has-[>button]:-ms-1 has-[>kbd]:ms-[-0.15rem] order-first',
        'inline-end': 'pe-2 has-[>button]:-me-1 has-[>kbd]:me-[-0.15rem] order-last',
        'block-start':
          'px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2 order-first w-full justify-start',
        'block-end':
          'px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2 order-last w-full justify-start',
      },
    },
    defaultVariants: {
      align: 'inline-start',
    },
  },
);

type InputGroupAddonVariants = VariantProps<typeof inputGroupAddonVariants>;

@Directive({
  selector: '[hlmInputGroupAddon],hlm-input-group-addon',
  exportAs: 'hlmInputGroupAddon',
  host: {
    role: 'group',
    'data-slot': 'input-group-addon',
    '[attr.data-align]': 'align()',
    '(click)': '_focusField($event)',
  },
})
export class HlmInputGroupAddon {
  public readonly align = input<InputGroupAddonVariants['align']>('inline-start');
  private readonly _element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    classes(() => inputGroupAddonVariants({ align: this.align() }));
  }

  /** The pointer shows a text cursor here, so a click starts typing. Controls in the addon keep their own click. */
  protected _focusField(event: Event): void {
    if ((event.target as Element).closest('button, a, input, select, textarea, label')) return;
    this._element.parentElement?.querySelector<HTMLElement>('[data-slot=input-group-control]')?.focus();
  }
}
