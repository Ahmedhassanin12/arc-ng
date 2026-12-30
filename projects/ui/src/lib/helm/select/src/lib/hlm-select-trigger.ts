import type { BooleanInput } from '@angular/cdk/coercion';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown } from '@ng-icons/lucide';
import { BrnFieldControlDescribedBy } from '@spartan-ng/brain/field';
import { BrnSelectTrigger, injectBrnSelectBase } from '@spartan-ng/brain/select';
import { hlm } from '@arc-ng/ui/utils';
import type { ClassValue } from 'cn';

@Component({
  selector: 'hlm-select-trigger',
  exportAs: 'hlmSelectTrigger',
  imports: [NgIcon, BrnSelectTrigger, BrnFieldControlDescribedBy],
  providers: [provideIcons({ lucideChevronDown })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The button inside carries them.
  host: { '[attr.aria-label]': 'null', '[attr.aria-describedby]': 'null' },
  template: `
    <button
      brnSelectTrigger
      brnFieldControlDescribedBy
      [aria-describedby]="ariaDescribedby()"
      [attr.aria-label]="ariaLabel()"
      [forceInvalid]="forceInvalid()"
      [id]="buttonId()"
      [class]="_computedClass()"
      [aria-invalid]="ariaInvalidInput()"
      [attr.data-size]="size()"
      data-slot="select-trigger"
      (keydown)="_openOnLetter($event)"
    >
      <ng-content />
      <ng-icon
        name="lucideChevronDown"
        class="icon-muted-foreground text-[length:--spacing(4)] ms-auto"
      />
    </button>
  `,
})
export class HlmSelectTrigger {
  private static _id = 0;

  private readonly _select = injectBrnSelectBase();

  /**
   * A letter on the closed button opens the list, and the brain moves to the option that starts with it.
   * Nothing is chosen until Enter.
   */
  protected _openOnLetter(event: KeyboardEvent): void {
    const { key, ctrlKey, metaKey, altKey } = event;
    if (key.length !== 1 || key === ' ' || ctrlKey || metaKey || altKey || this._select.isExpanded()) return;
    this._select.open();
    // The list marks its first option on opening, and the search starts after the marked one. Without
    // a value, take the mark away so that the first option can match. The search waits for 200ms.
    if (!this._select.hasValue()) setTimeout(() => this._select.keyManager.setActiveItem(-1), 100);
  }

  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm(
      'cursor-pointer disabled:cursor-default border-input data-placeholder:text-muted-foreground enabled:hover:bg-[color-mix(in_oklch,var(--card),var(--foreground)_6%)] enabled:active:bg-accent focus-visible:border-ring data-[matches-spartan-invalid=true]:ring-destructive/20 data-[matches-spartan-invalid=true]:border-destructive gap-1.5 rounded-md border bg-card py-2 ps-2.5 pe-2 text-sm transition-colors duration-(--duration-fast) pointer-coarse:min-h-11 data-[matches-spartan-invalid=true]:ring-3 data-[size=default]:h-9 data-[size=sm]:h-8 flex w-fit max-w-full items-center justify-between whitespace-nowrap outline-none disabled:cursor-not-allowed disabled:opacity-50 *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:truncate [&_ng-icon]:pointer-events-none [&_ng-icon]:shrink-0',
      this.userClass(),
    ),
  );

  public readonly buttonId = input<string>(`hlm-select-trigger-${HlmSelectTrigger._id++}`);

  public readonly size = input<'default' | 'sm'>('default');

  /** Name of the button, when there is no visible label. */
  public readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  /** Ids of the elements that describe the button, such as an error. */
  public readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });

  /** Whether to force the trigger into an invalid state. */
  public readonly forceInvalid = input<boolean, BooleanInput>(false, {
    transform: booleanAttribute,
  });

  /** Manual override for aria-invalid. When not set, auto-detects from the parent autocomplete error state. */
  public readonly ariaInvalidInput = input<boolean | undefined, BooleanInput>(undefined, {
    transform: (v: BooleanInput) => (v === '' || v === undefined ? undefined : booleanAttribute(v)),
    alias: 'aria-invalid',
  });
}
