import type { BooleanInput, NumberInput } from '@angular/cdk/coercion';
import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  Injectable,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCircleCheck,
  lucideInfo,
  lucideLoader2,
  lucideOctagonX,
  lucideTriangleAlert,
} from '@ng-icons/lucide';
import { BrnSonnerImports, type ToasterProps } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@arc-ng/ui/button';
import { hlm } from '@arc-ng/ui/utils';
import type { ClassValue } from 'cn';

/** Sonner's own colours, swapped for the tokens. Its close button would stay white on a dark page. */
const TOKEN_STYLE: Record<string, string> = {
  '--normal-bg': 'var(--popover)',
  '--normal-text': 'var(--popover-foreground)',
  '--normal-border': 'var(--border)',
  '--border-radius': 'var(--radius)',
  '--brn-sonner-toast-close-button-background': 'var(--popover)',
  '--brn-sonner-toast-close-button-color': 'var(--popover-foreground)',
  '--brn-sonner-toast-close-button-border': '1px solid var(--border)',
  '--brn-sonner-toast-close-button-hover-background': 'var(--muted)',
  '--brn-sonner-toast-close-button-hover-color': 'var(--popover-foreground)',
  '--brn-sonner-toast-close-button-hover-border-color': 'var(--border)',
};

/** The nine places a toast can show: an edge or the middle, then left, center or right. */
export type HlmToastPosition = `${'top' | 'middle' | 'bottom'}-${'left' | 'center' | 'right'}`;

/** For one toast: `toast('Saved', { position: toastPosition('middle-center') })`. */
export function toastPosition(position: HlmToastPosition): ToasterProps['position'] {
  // Sonner's type has no middle row. The styles of the toaster add it.
  return position as ToasterProps['position'];
}

/**
 * Every Sonner toaster draws every toast, and they share the measured heights, so a second one
 * puts a copy on top and spreads the stack apart. Only the first one on the page draws.
 */
@Injectable({ providedIn: 'root' })
class ToasterRegistry {
  readonly toasters = signal<readonly object[]>([]);
}

/** Sonner places toasts at the top or the bottom only. */
const MIDDLE_STYLES = `
  [data-sonner-toaster][data-y-position='middle'] {
    top: calc(50% - var(--front-toast-height, 4rem) / 2);
  }
  [data-sonner-toast][data-y-position='middle'] {
    top: 0;
    --lift: 1;
    --lift-amount: var(--gap);
  }
  [data-sonner-toast][data-y-position='middle'][data-mounted='false'] {
    --y: translateY(-50%);
  }
`;

/**
 * Shows the messages sent with `toast()`. Place it once in your app; more of them draw nothing.
 *
 * @example
 * <hlm-toaster position="middle-center" />
 */
@Component({
  selector: 'hlm-toaster',
  exportAs: 'hlmToaster',
  imports: [BrnSonnerImports, HlmButtonImports, NgIcon],
  providers: [
    provideIcons({
      lucideCircleCheck,
      lucideInfo,
      lucideTriangleAlert,
      lucideOctagonX,
      lucideLoader2,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: MIDDLE_STYLES,
  template: `
    @if (_draws()) {
    <brn-sonner-toaster
      [class]="_computedClass()"
      [invert]="invert()"
      [theme]="_computedTheme()"
      [position]="_computedPosition()"
      [hotKey]="hotKey()"
      [richColors]="richColors()"
      [expand]="expand()"
      [duration]="duration()"
      [visibleToasts]="visibleToasts()"
      [closeButton]="closeButton()"
      [toastOptions]="_computedToastOptions()"
      [offset]="offset()"
      [style]="_computedStyle()"
    >
      <ng-template #loadingIcon>
        <ng-icon
          name="lucideLoader2"
          class="overflow-visible! text-base [&>svg]:motion-safe:animate-spin"
        />
      </ng-template>
      <ng-template #successIcon>
        <ng-icon name="lucideCircleCheck" class="icon-success overflow-visible! icon-4" />
      </ng-template>
      <ng-template #errorIcon>
        <ng-icon name="lucideOctagonX" class="icon-danger overflow-visible! icon-4" />
      </ng-template>
      <ng-template #infoIcon>
        <ng-icon name="lucideInfo" class="overflow-visible! icon-4" />
      </ng-template>
      <ng-template #warningIcon>
        <ng-icon name="lucideTriangleAlert" class="icon-warning overflow-visible! icon-4" />
      </ng-template>
      <button
        *brnToastAction="let action; let toast = toast"
        [style]="toast.actionButtonStyle"
        hlmBtn
        size="sm"
        (click)="action.onClick($event)"
      >
        {{ action.label }}
      </button>
      <button
        *brnToastCancelAction="let cancel; let toast = toast"
        [style]="toast.cancelButtonStyle"
        hlmBtn
        size="sm"
        variant="secondary"
        (click)="cancel.onClick($event)"
      >
        {{ cancel.label }}
      </button>
    </brn-sonner-toaster>
    }
  `,
})
export class HlmToaster {
  public readonly invert = input<ToasterProps['invert'], BooleanInput>(false, {
    transform: booleanAttribute,
  });
  /** Follows the `.dark` class of the page when not set. */
  public readonly theme = input<ToasterProps['theme']>();
  /** Where toasts show. One toast can go elsewhere with `toastPosition()`. */
  public readonly position = input<HlmToastPosition>('bottom-right');
  protected readonly _computedPosition = computed(() => toastPosition(this.position()));
  public readonly hotKey = input<ToasterProps['hotkey']>(['altKey', 'KeyT']);
  public readonly richColors = input<ToasterProps['richColors'], BooleanInput>(false, {
    transform: booleanAttribute,
  });
  public readonly expand = input<ToasterProps['expand'], BooleanInput>(false, {
    transform: booleanAttribute,
  });
  public readonly duration = input<ToasterProps['duration'], NumberInput>(4000, {
    transform: numberAttribute,
  });
  public readonly visibleToasts = input<ToasterProps['visibleToasts'], NumberInput>(3, {
    transform: numberAttribute,
  });
  public readonly closeButton = input<ToasterProps['closeButton'], BooleanInput>(false, {
    transform: booleanAttribute,
  });
  public readonly toastOptions = input<ToasterProps['toastOptions']>({});

  protected readonly _computedToastOptions = computed(() => {
    const options = this.toastOptions();
    return {
      ...options,
      classes: {
        ...options?.classes,
        toast: hlm(
          'rounded-lg! shadow-popover! font-sans! focus-visible:outline-2! focus-visible:outline-solid! focus-visible:outline-offset-2! focus-visible:outline-ring!',
          options?.classes?.toast,
        ),
      },
    };
  });
  public readonly offset = input<ToasterProps['offset']>(null);
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  /** Added to the token colours, so setting one value keeps the others. */
  public readonly userStyle = input<Record<string, string>>({}, { alias: 'style' });

  protected readonly _computedStyle = computed(() => ({ ...TOKEN_STYLE, ...this.userStyle() }));

  private readonly _pageTheme = signal<'light' | 'dark'>('light');
  protected readonly _computedTheme = computed(() => this.theme() ?? this._pageTheme());

  protected readonly _computedClass = computed(() => hlm('toaster group', this.userClass()));

  private readonly _registry = inject(ToasterRegistry);
  protected readonly _draws = computed(() => this._registry.toasters()[0] === this);

  constructor() {
    const root = inject(DOCUMENT).documentElement;
    const destroyRef = inject(DestroyRef);
    this._registry.toasters.update((all) => [...all, this]);
    destroyRef.onDestroy(() => this._registry.toasters.update((all) => all.filter((one) => one !== this)));
    afterNextRender(() => {
      const read = () => this._pageTheme.set(root.classList.contains('dark') ? 'dark' : 'light');
      read();
      const observer = new MutationObserver(read);
      observer.observe(root, { attributes: true, attributeFilter: ['class'] });
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
