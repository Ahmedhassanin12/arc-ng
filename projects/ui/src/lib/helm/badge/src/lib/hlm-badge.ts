import { Directive, input } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';
import { type VariantProps, cva } from 'class-variance-authority';

const badgeVariants = cva(
  'h-5 gap-1 border border-transparent px-2 py-0.5 text-xs font-medium transition-colors has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&>ng-icon]:text-[length:--spacing(3)] group/badge outline-none focus-visible:ring-ring aria-invalid:border-destructive inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:ring-2 [&>ng-icon]:pointer-events-none duration-(--duration-fast) [a]:relative [a]:overflow-visible [a]:pointer-coarse:after:absolute [a]:pointer-coarse:after:-inset-x-1 [a]:pointer-coarse:after:-inset-y-3',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground [a]:hover:bg-primary-hover',
        secondary: 'bg-secondary text-secondary-foreground [a]:hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]',
        success: 'bg-success-soft text-success [a]:hover:border-current',
        warning: 'bg-warning-soft text-warning [a]:hover:border-current',
        destructive:
          'border-outline text-danger [a]:hover:bg-danger-soft',
        'destructive-soft': 'bg-danger-soft text-danger [a]:hover:border-current',
        outline: 'border-outline text-foreground [a]:hover:bg-hover [a]:active:bg-accent',
        ghost: '[a]:hover:bg-hover [a]:active:bg-accent',
        link: 'text-primary underline decoration-input underline-offset-4 hover:decoration-current',
      },
      shape: {
        pill: 'rounded-full',
        rounded: 'rounded-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      shape: 'pill',
    },
  },
);

export type BadgeVariants = VariantProps<typeof badgeVariants>;

@Directive({
  selector: '[hlmBadge],hlm-badge',
  exportAs: 'hlmBadge',
  host: {
    'data-slot': 'badge',
    '[attr.data-variant]': 'variant()',
  },
})
export class HlmBadge {
  /** Look of the badge. Give `success`, `warning` and `destructive` an icon too, so they do not depend on colour. */
  public readonly variant = input<BadgeVariants['variant']>('default');

  /** `pill` has round ends, `rounded` has small corners. */
  public readonly shape = input<BadgeVariants['shape']>('pill');

  constructor() {
    classes(() => badgeVariants({ variant: this.variant(), shape: this.shape() }));
  }
}
