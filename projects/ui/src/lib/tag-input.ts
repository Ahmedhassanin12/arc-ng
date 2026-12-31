import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { BrnFieldA11yService, BrnFieldControl, provideBrnLabelable } from '@spartan-ng/brain/field';

let nextTagInputId = 0;

/** Words of the tag input, for other languages. */
export interface TagInputLabels {
  /** Name of the button that removes a tag. */
  readonly remove: (tag: string) => string;
  /** Name of the group of suggestions. `label` is empty when a field label names the input. */
  readonly suggestions: (label: string) => string;
  /** Placeholder when no more tags fit. */
  readonly full: string;
  /** Read out and shown after a tag was added. */
  readonly added: (tag: string) => string;
  /** Read out and shown after a tag was removed. */
  readonly removed: (tag: string) => string;
  /** Shown when the tag is already there. */
  readonly duplicate: (tag: string) => string;
  /** Shown when a tag is typed after the last one that fits. */
  readonly limit: (count: number) => string;
}

const LABELS: TagInputLabels = {
  remove: (tag) => `Remove ${tag}`,
  suggestions: (label) => (label ? `${label} suggestions` : 'Suggestions'),
  full: 'Limit reached',
  added: (tag) => `Added "${tag}".`,
  removed: (tag) => `Removed "${tag}".`,
  duplicate: (tag) => `"${tag}" is already added.`,
  limit: (count) => `Maximum of ${count} ${count === 1 ? 'tag' : 'tags'} reached.`,
};

/**
 * Editable tag / chip input with keyboard commit (Enter or comma), Backspace removal,
 * optional suggestions, duplicate prevention, and max-tag limits. Works with `formControl`,
 * `ngModel` and `formField`.
 *
 * @example
 * <arc-tag-input
 *   [(value)]="tags"
 *   [suggestions]="['Angular', 'Signals', 'Tailwind']"
 *   label="Skills" />
 */
@Component({
  selector: 'arc-tag-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  providers: [provideIcons({ lucideX }), provideBrnLabelable(ArcTagInput)],
  hostDirectives: [BrnFieldControl],
  host: { class: 'block w-full min-w-0', '(focusout)': 'onFocusout($event)' },
  template: `
    <div
      #box
      class="flex min-h-10 flex-wrap items-center gap-1.5 pointer-coarse:gap-2.5 rounded-md border border-input bg-card px-2 py-1.5 text-sm transition-colors duration-(--duration-fast)"
      [class]="
        isInvalid()
          ? 'border-danger! ring-3 ring-danger/20'
          : 'focus-within:border-ring focus-within:ring-1 focus-within:ring-ring'
      "
      [class.opacity-50]="disabled()"
      (click)="focusInput()"
    >
      @for (tag of tags(); track $index) {
        <span class="inline-flex max-w-full items-center gap-1 rounded-sm border border-border bg-muted py-0.5 ps-2 pe-1 text-sm text-foreground">
          <span class="truncate">{{ tag }}</span>
          <button
            type="button"
            class="relative inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-xs text-muted-foreground outline-none transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground active:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed pointer-coarse:size-7 pointer-coarse:after:absolute pointer-coarse:after:-inset-2"
            [disabled]="disabled()"
            [attr.aria-label]="words().remove(tag)"
            (click)="removeAt($index, $event)"
          >
            <ng-icon name="lucideX" class="icon-3.5" aria-hidden="true" />
          </button>
        </span>
      }

      <input
        #field
        type="text"
        class="h-7 min-w-28 flex-1 bg-transparent px-1 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        [id]="inputId()"
        [attr.aria-label]="label() || null"
        [attr.aria-invalid]="isInvalid() || null"
        [attr.aria-describedby]="describedBy()"
        [placeholder]="atLimit() ? words().full : placeholder()"
        [disabled]="disabled()"
        [value]="draft()"
        (input)="onInput(field.value)"
        (keydown)="onKeydown($event)"
      />
    </div>

    @if (availableSuggestions().length > 0 && !disabled() && !atLimit()) {
      <div #chips class="mt-2 flex flex-wrap items-center gap-1.5" role="group" [attr.aria-label]="words().suggestions(label())">
        @for (item of availableSuggestions(); track item) {
          <button
            type="button"
            class="cursor-pointer rounded-full border border-outline bg-card px-2.5 py-0.5 text-xs font-medium text-muted-foreground outline-none transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground active:bg-accent focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11 pointer-coarse:px-3"
            (click)="addSuggestion(item, $index)"
          >
            + {{ item }}
          </button>
        }
      </div>
    }

    <p
      [id]="statusId()"
      class="mt-1.5 min-h-4 text-xs"
      [class]="noticeTone() === 'warning' ? 'text-warning' : 'text-muted-foreground'"
      aria-live="polite"
    >
      {{ notice() }}
    </p>
  `,
})
export class ArcTagInput {
  /** Selected tags (two-way bindable). */
  readonly value = model<readonly string[]>([]);
  /** Input placeholder when ready for another tag. */
  readonly placeholder = input('Add tag...');
  /** Accessible name. Leave it out when a `hlmFieldLabel` names the field. */
  readonly label = input('');
  /** Optional quick-add suggestion chips shown below the input. */
  readonly suggestions = input<readonly string[]>([]);
  /** Maximum number of tags allowed (`null` for unlimited). */
  readonly maxTags = input<number | null>(null);
  /** Permits repeated values when `true`. */
  readonly allowDuplicates = input(false);
  /** Disables adding and removing tags. A form sets this for you. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Id of the text field, for a `<label for>`. */
  readonly inputId = input(`arc-tag-input-${nextTagInputId++}`);
  /** Your own words, for example in another language. */
  readonly labels = input<Partial<TagInputLabels>>({});

  /** Emits each newly added tag. */
  readonly added = output<string>();
  /** Emits each removed tag. */
  readonly removed = output<string>();
  /** Emits when focus leaves the tags, the field and the suggestions. A form then counts it as touched. */
  readonly touch = output<void>();

  /** @internal The id a field label points to. */
  readonly labelableId = this.inputId;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly control = inject(BrnFieldControl);
  private readonly a11y = inject(BrnFieldA11yService, { optional: true });
  protected readonly isInvalid = computed(() => !!this.control.spartanInvalid());
  protected readonly words = computed<TagInputLabels>(() => ({ ...LABELS, ...this.labels() }));
  /** A form may hold `null`, for example after a reset. */
  protected readonly tags = computed<readonly string[]>(() => this.value() ?? []);
  /** The focus is on its way to another button here, so it did not leave. */
  private moving = false;
  private readonly injector = inject(Injector);
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  private readonly chips = viewChild<ElementRef<HTMLElement>>('chips');
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  protected readonly statusId = computed(() => `${this.inputId()}-status`);
  protected readonly draft = signal('');
  protected readonly notice = signal('');
  protected readonly noticeTone = signal<'muted' | 'warning'>('muted');
  protected readonly describedBy = computed(
    () => [this.a11y?.describedBy(), this.notice() && this.statusId()].filter(Boolean).join(' ') || null,
  );

  protected readonly atLimit = computed(() => {
    const limit = this.maxTags();
    return limit !== null && this.tags().length >= limit;
  });

  protected readonly availableSuggestions = computed(() => {
    const current = new Set(this.tags().map((t) => t.toLowerCase()));
    return this.suggestions().filter((item) => this.allowDuplicates() || !current.has(item.toLowerCase()));
  });

  protected onFocusout(event: FocusEvent): void {
    if (!this.moving && !this.host.contains(event.relatedTarget as Node | null)) this.touch.emit();
  }

  protected focusInput(): void {
    if (!this.disabled()) {
      this.field().nativeElement.focus();
    }
  }

  protected onInput(raw: string): void {
    if (raw.includes(',')) {
      const parts = raw.split(',');
      const last = parts.pop() ?? '';
      for (const part of parts) this.addTag(part);
      this.draft.set(last);
      this.field().nativeElement.value = last;
      return;
    }
    this.draft.set(raw);
    if (this.noticeTone() === 'warning') {
      this.notice.set('');
      this.noticeTone.set('muted');
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    // While a word is being composed, as in Japanese or Chinese, the keys belong to the keyboard.
    // Safari ends the word before it sends the key, and marks that key with 229.
    if (this.disabled() || event.isComposing || event.keyCode === 229) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      if (this.draft().trim()) this.addTag(this.draft());
    } else if (event.key === 'Backspace' && this.draft() === '' && this.tags().length > 0) {
      this.removeTag(this.tags().length - 1);
    }
  }

  /** Adds a suggestion and keeps the focus nearby, because the pressed button goes away. */
  protected addSuggestion(item: string, index: number): void {
    this.addTag(item);
    this.focusNear(() => this.chips()?.nativeElement, index);
  }

  /** Removes the tag of a pressed button and moves the focus to the tag that takes its place. */
  protected removeAt(index: number, event: Event): void {
    event.stopPropagation();
    this.removeTag(index);
    this.focusNear(() => this.box().nativeElement, index);
  }

  protected addTag(raw: string): void {
    const cleaned = raw.trim();
    if (!cleaned || this.disabled()) return;
    const limit = this.maxTags();
    if (limit !== null && this.tags().length >= limit) {
      this.notice.set(this.words().limit(limit));
      this.noticeTone.set('warning');
      return;
    }
    const duplicate = this.tags().some((tag) => tag.toLowerCase() === cleaned.toLowerCase());
    if (duplicate && !this.allowDuplicates()) {
      this.notice.set(this.words().duplicate(cleaned));
      this.noticeTone.set('warning');
      return;
    }
    this.value.set([...this.tags(), cleaned]);
    this.draft.set('');
    this.field().nativeElement.value = '';
    this.notice.set(this.words().added(cleaned));
    this.noticeTone.set('muted');
    this.added.emit(cleaned);
  }

  protected removeTag(index: number): void {
    if (this.disabled()) return;
    const target = this.tags()[index];
    if (target === undefined) return;
    this.value.set(this.tags().filter((_, i) => i !== index));
    this.notice.set(this.words().removed(target));
    this.noticeTone.set('muted');
    this.removed.emit(target);
  }

  /** Focuses the button at `index`, or else the last one. Without buttons, the text field. */
  private focusNear(parent: () => HTMLElement | undefined, index: number): void {
    this.moving = true;
    afterNextRender(
      () => {
        const buttons = parent()?.querySelectorAll('button') ?? [];
        (buttons[Math.min(index, buttons.length - 1)] ?? this.field().nativeElement).focus();
        this.moving = false;
      },
      { injector: this.injector },
    );
  }
}
