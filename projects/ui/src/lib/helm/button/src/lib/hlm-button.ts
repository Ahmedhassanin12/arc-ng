import { Directive, ElementRef, Renderer2, booleanAttribute, effect, inject, input, signal } from '@angular/core';
import { BrnButton } from '@spartan-ng/brain/button';
import { classes } from '@arc-ng/ui/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ClassValue } from 'cn';
import { injectBrnButtonConfig } from './hlm-button.token';

export const buttonVariants = cva(
  "focus-visible:ring-ring data-[matches-spartan-invalid=true]:ring-destructive/20 data-[matches-spartan-invalid=true]:border-destructive rounded-md border border-transparent bg-clip-padding text-sm font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[matches-spartan-invalid=true]:ring-3 [&_ng-icon:not([class*='text-'])]:text-[length:--spacing(4)] group/button inline-flex cursor-pointer shrink-0 items-center justify-center whitespace-nowrap transition-colors duration-(--duration-fast) pointer-coarse:min-h-11 pointer-coarse:min-w-11 outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_ng-icon]:pointer-events-none [&_ng-icon]:shrink-0",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary-hover active:bg-[color-mix(in_oklch,var(--primary-hover),var(--primary-foreground)_12%)]',
        // Solid under the pointer too: this button may float above text.
        outline:
          'border-outline bg-card hover:bg-[color-mix(in_oklch,var(--card),var(--foreground)_8%)] hover:text-foreground active:bg-accent aria-expanded:bg-accent aria-expanded:text-foreground',
        secondary:
          'bg-secondary text-secondary-foreground aria-expanded:bg-secondary aria-expanded:text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] active:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_12%)]',
        ghost:
          'hover:bg-hover hover:text-foreground active:bg-accent aria-expanded:bg-accent aria-expanded:text-foreground',
        destructive:
          'border-outline bg-card text-destructive hover:bg-danger-soft active:border-danger active:bg-danger-soft',
        // The filled one, for the confirm button of a question about deleting.
        'destructive-soft':
          'bg-danger-soft text-danger hover:bg-[color-mix(in_oklch,var(--danger-soft),var(--danger)_8%)] active:bg-[color-mix(in_oklch,var(--danger-soft),var(--danger)_14%)]',
        link: 'text-primary underline decoration-input underline-offset-4 hover:decoration-current active:text-muted-foreground',
      },
      size: {
        default:
          'h-9 gap-1.5 px-3 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2',
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),8px)] px-2 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_ng-icon:not([class*='text-'])]:text-[length:--spacing(3)]",
        sm: 'h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5',
        lg: 'h-10 gap-1.5 px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2',
        icon: 'size-9',
        'icon-xs':
          "size-6 rounded-[min(var(--radius-md),8px)] in-data-[slot=button-group]:rounded-md [&_ng-icon:not([class*='text-'])]:text-[length:--spacing(3)]",
        'icon-sm':
          'size-8 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-md',
        'icon-lg': 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

/**
 * The label turns see-through instead of going away, so the button keeps its width and its name.
 * The spinner is drawn by the button itself, in the colour the label had.
 */
const loadingClasses = (variant: ButtonVariants['variant'], size: ButtonVariants['size']) => [
  "text-transparent! relative cursor-default decoration-transparent *:opacity-0 after:absolute after:inset-0 after:m-auto after:rounded-full after:border-2 after:border-current after:border-e-transparent after:content-[''] motion-safe:after:animate-spin",
  size === 'xs' || size === 'icon-xs' ? 'after:size-3' : 'after:size-4',
  variant === 'default'
    ? 'after:text-primary-foreground'
    : variant === 'destructive' || variant === 'destructive-soft'
      ? 'after:text-destructive'
      : 'after:text-foreground',
];

export type ButtonVariants = VariantProps<typeof buttonVariants>;

@Directive({
  selector: 'button[hlmBtn], a[hlmBtn]',
  exportAs: 'hlmBtn',
  hostDirectives: [{ directive: BrnButton, inputs: ['disabled'] }],
  host: { 'data-slot': 'button' },
})
export class HlmButton {
  private readonly _config = injectBrnButtonConfig();

  private readonly _additionalClasses = signal<ClassValue>('');

  public readonly variant = input<ButtonVariants['variant']>(this._config.variant);

  public readonly size = input<ButtonVariants['size']>(this._config.size);

  /** Shows a spinner in place of the label. The button keeps its width, name and focus, and cannot be pressed. */
  public readonly loading = input(false, { transform: booleanAttribute });

  constructor() {
    const button = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const renderer = inject(Renderer2);
    const brn = inject(BrnButton);
    const isLink = button.tagName === 'A';
    // Not `disabled`, which would take the focus away from someone who uses the keyboard.
    // A link has no `disabled` of its own, so screen readers are told here too.
    effect((onCleanup) => {
      const loading = this.loading();
      if (!loading && !(isLink && brn.disabled())) return;
      const hadAriaDisabled = button.hasAttribute('aria-disabled');
      renderer.setAttribute(button, 'aria-disabled', 'true');
      onCleanup(() => {
        if (!hadAriaDisabled) renderer.removeAttribute(button, 'aria-disabled');
      });
    });
    effect((onCleanup) => {
      if (!this.loading()) return;
      renderer.setAttribute(button, 'aria-busy', 'true');
      const allowPresses = renderer.listen(
        button,
        'click',
        (event: Event) => {
          event.preventDefault();
          event.stopImmediatePropagation();
        },
        { capture: true },
      );
      onCleanup(() => {
        allowPresses();
        renderer.removeAttribute(button, 'aria-busy');
      });
    });
    classes(() => [
      buttonVariants({ variant: this.variant(), size: this.size() }),
      this.loading() && loadingClasses(this.variant(), this.size()),
      this._additionalClasses(),
    ]);
  }

  setClass(classes: string): void {
    this._additionalClasses.set(classes);
  }
}
