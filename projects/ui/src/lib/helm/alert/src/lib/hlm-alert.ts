import { computed, Directive, input } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';
import { cva, type VariantProps } from 'class-variance-authority';

const alertVariants = cva(
  [
    'bg-card text-card-foreground group/alert grid w-full grid-cols-[minmax(0,1fr)] gap-x-3 gap-y-0.5 rounded-lg border border-border px-4 py-3 text-start text-sm shadow-panel',
    'has-[>ng-icon]:grid-cols-[auto_minmax(0,1fr)] has-data-[slot=alert-action]:grid-cols-[minmax(0,1fr)_auto] has-[>ng-icon]:has-data-[slot=alert-action]:grid-cols-[auto_minmax(0,1fr)_auto]',
    '[&>ng-icon]:icon-4 [&>ng-icon]:row-span-2 [&>ng-icon]:translate-y-0.5',
  ],
  {
    variants: {
      variant: {
        default: '[&>ng-icon]:icon-muted-foreground',
        success: '[&>ng-icon]:icon-success',
        warning: '[&>ng-icon]:icon-warning',
        destructive: '[&>ng-icon]:icon-danger',
      },
      appearance: {
        outline: '',
        soft: 'border-transparent shadow-none',
      },
    },
    compoundVariants: [
      { appearance: 'soft', variant: 'default', class: 'bg-muted' },
      { appearance: 'soft', variant: 'success', class: 'bg-success-soft *:data-[slot=alert-title]:text-success' },
      { appearance: 'soft', variant: 'warning', class: 'bg-warning-soft *:data-[slot=alert-title]:text-warning' },
      { appearance: 'soft', variant: 'destructive', class: 'bg-danger-soft *:data-[slot=alert-title]:text-danger' },
    ],
    defaultVariants: {
      variant: 'default',
      appearance: 'outline',
    },
  },
);

export type AlertVariants = VariantProps<typeof alertVariants>;

/** A message that stays on the page. Give it an icon, so its meaning does not depend on colour. */
@Directive({
  selector: 'hlm-alert,[hlmAlert]',
  exportAs: 'hlmAlert',
  host: {
    'data-slot': 'alert',
    '[attr.role]': '_role()',
  },
})
export class HlmAlert {
  /** What the message is about. It colours the icon. */
  public readonly variant = input<AlertVariants['variant']>('default');

  /** `soft` fills the background with the colour of the variant. */
  public readonly appearance = input<AlertVariants['appearance']>('outline');

  /** How screen readers announce it when it appears: `alert` at once, `status` when they are ready. */
  public readonly role = input<'alert' | 'status' | 'note' | undefined>();
  protected readonly _role = computed(
    () => this.role() ?? (this.variant() === 'destructive' || this.variant() === 'warning' ? 'alert' : 'status'),
  );

  constructor() {
    classes(() => alertVariants({ variant: this.variant(), appearance: this.appearance() }));
  }
}
