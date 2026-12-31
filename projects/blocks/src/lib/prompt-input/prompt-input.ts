import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowUp,
  lucideChevronDown,
  lucideCircleAlert,
  lucideFile,
  lucidePlus,
  lucideQuote,
  lucideSquare,
  lucideX,
} from '@ng-icons/lucide';

export interface PromptModel {
  /** Stable model id sent with the prompt. */
  readonly id: string;
  /** Name shown in the picker. */
  readonly name: string;
  /** Short explanation of when to choose it. */
  readonly description?: string;
  /** Logo as SVG, such as `simpleClaude` from `@ng-icons/simple-icons`. */
  readonly icon?: string;
}

export interface PromptTool {
  /** Stable tool id sent with the prompt. */
  readonly id: string;
  /** What the tool does, such as `'Search the web'`. */
  readonly label: string;
  /** Icon as SVG, such as `lucideGlobe` from `@ng-icons/lucide`. */
  readonly icon: string;
}

export interface PromptAttachment {
  /** Stable unique attachment id. */
  readonly id: string;
  /** File name shown to the user. */
  readonly name: string;
  /** File size in bytes. */
  readonly sizeBytes: number;
  /** The chosen file, ready to upload. */
  readonly file?: File;
  /** Address of the picture, for images. It works until the prompt input is removed. To keep it longer, make your own from `file`. */
  readonly previewUrl?: string;
}

export interface PromptSubmission {
  /** Trimmed prompt text. */
  readonly text: string;
  /** Files sent with the prompt. */
  readonly attachments: readonly PromptAttachment[];
  /** Chosen model, or `null` when there is no picker. */
  readonly modelId: string | null;
  /** Ids of the tools that are on. */
  readonly toolIds: readonly string[];
  /** The passage of a reply that this prompt is about. Left out when nothing is quoted. */
  readonly quote?: string;
}

/** Words of the prompt input, for other languages. */
export interface PromptInputLabels {
  /** Name of the group of starter prompts. */
  readonly suggestions: string;
  /** Name of the meter that shows how full the context is. */
  readonly contextUsage: string;
  /** Read out before the quoted passage. */
  readonly about: string;
  /** Name of the button that removes the quote. */
  readonly removeQuote: string;
  /** Name of the list of files. */
  readonly attachedFiles: string;
  /** Name of the button that opens the file dialog. */
  readonly attach: string;
  /** Name of the button that removes a file. */
  readonly removeFile: (name: string) => string;
  /** Name of the model picker. */
  readonly model: (name: string) => string;
  /** Name of the send button. */
  readonly send: string;
  /** Name of the same button while a reply is being written. */
  readonly stop: string;
  /** Shown when `accept` does not allow a file. */
  readonly notAccepted: (name: string, accept: string) => string;
  /** Shown when a file is too large. */
  readonly tooLarge: (name: string, maxMb: number) => string;
  /** Shown when there are too many files. */
  readonly tooMany: (max: number) => string;
}

const LABELS: PromptInputLabels = {
  suggestions: 'Prompt suggestions',
  contextUsage: 'Context usage',
  about: 'About:',
  removeQuote: 'Remove the quote',
  attachedFiles: 'Attached files',
  attach: 'Attach files',
  removeFile: (name) => `Remove ${name}`,
  model: (name) => `Model: ${name}`,
  send: 'Send',
  stop: 'Stop the reply',
  notAccepted: (name, accept) => `"${name}" cannot be attached. Choose ${accept}.`,
  tooLarge: (name, maxMb) => `"${name}" is over ${maxMb} MB. Choose a smaller file.`,
  tooMany: (max) => `You can attach ${max} ${max === 1 ? 'file' : 'files'} at most. Remove one to add another.`,
};

let nextId = 0;

/**
 * Block: AI Prompt Input (free)
 * Enter sends and Shift+Enter adds a line. While a reply is being written, the send
 * button becomes the stop button in the same place, and the next prompt can be drafted.
 *
 * @example
 * <arc-prompt-input
 *   [(value)]="draft"
 *   [models]="models"
 *   [(modelId)]="modelId"
 *   [tools]="[{ id: 'web', label: 'Search the web', icon: lucideGlobe }]"
 *   [(activeTools)]="toolIds"
 *   [status]="replying() ? 'streaming' : 'ready'"
 *   (send)="ask($event)"
 *   (stop)="cancel()" />
 */
@Component({
  selector: 'arc-prompt-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports, NgIcon],
  providers: [
    provideIcons({
      lucideArrowUp,
      lucideChevronDown,
      lucideCircleAlert,
      lucideFile,
      lucidePlus,
      lucideQuote,
      lucideSquare,
      lucideX,
    }),
  ],
  host: { class: '@container block min-w-0' },
  template: `
    @if (suggestions().length > 0) {
      <!-- They keep their room while hidden, so the field does not move at the first letter. -->
      <div
        class="mb-2 flex flex-wrap gap-1.5"
        [class.invisible]="value().trim() || disabled()"
        role="group"
        [attr.aria-label]="words().suggestions"
      >
        @for (prompt of suggestions(); track prompt) {
          <button
            type="button"
            class="cursor-pointer rounded-full border border-outline bg-card px-3 py-1 text-xs font-medium text-muted-foreground outline-none transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground active:bg-accent focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
            (click)="applySuggestion(prompt)"
          >
            {{ prompt }}
          </button>
        }
      </div>
    }

    <!-- No border by design: the fill shows the field and the cursor shows the focus. High-contrast modes draw the clear border. -->
    <form
      class="rounded-xl text-foreground transition-colors duration-(--duration-fast)"
      [class]="dragging() ? 'border border-primary bg-accent' : 'border border-transparent bg-[color-mix(in_oklch,var(--muted)_65%,var(--accent))]'"
      (submit)="onSubmit($event)"
      (dragover)="onDragOver($event)"
      (dragleave)="dragging.set(false)"
      (drop)="onDrop($event)"
    >
      @if (quote(); as passage) {
        <div class="m-2 mb-0 flex items-center gap-2 rounded-lg bg-ai-soft py-1 ps-3 pe-1 text-sm">
          <ng-icon name="lucideQuote" class="icon-4 shrink-0 text-ai" aria-hidden="true" />
          <span class="min-w-0 flex-1 truncate"><span class="sr-only">{{ words().about }} </span>{{ passage }}</span>
          <button hlmBtn variant="ghost" size="icon-xs" type="button" class="pointer-coarse:size-11" [attr.aria-label]="words().removeQuote" [disabled]="disabled()" (click)="removeQuote()">
            <ng-icon name="lucideX" aria-hidden="true" />
          </button>
        </div>
      }
      @if (attachments().length > 0) {
        <ul class="flex flex-nowrap items-center gap-2 overflow-x-auto px-3 pt-2.5 pb-1" [attr.aria-label]="words().attachedFiles">
          @for (file of attachments(); track file.id) {
            @if (file.previewUrl) {
              <li class="relative size-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                <img
                  [src]="file.previewUrl"
                  [alt]="file.name"
                  class="size-full object-cover"
                  (error)="dropPreview(file.id)"
                />
                <button
                  type="button"
                  class="absolute end-0.5 top-0.5 grid size-5 cursor-pointer place-items-center rounded-full border border-outline bg-card text-foreground outline-none transition-colors duration-(--duration-fast) after:absolute after:end-0 after:top-0 after:size-full hover:bg-[color-mix(in_oklch,var(--card),var(--foreground)_8%)] pointer-coarse:after:size-11 active:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-50"
                  [disabled]="disabled()"
                  [attr.aria-label]="words().removeFile(file.name)"
                  (click)="removeAttachment(file.id)"
                >
                  <ng-icon name="lucideX" class="icon-3" aria-hidden="true" />
                </button>
              </li>
            } @else {
              <li class="flex h-12 max-w-44 shrink-0 items-center gap-2 rounded-lg border border-border bg-card px-2 py-1.5 text-xs/4">
                <span class="grid size-7 shrink-0 place-items-center rounded-md bg-muted" aria-hidden="true">
                  <ng-icon name="lucideFile" class="icon-4 icon-muted-foreground" />
                </span>
                <span class="grid min-w-0">
                  <span class="truncate font-medium text-foreground">{{ file.name }}</span>
                  <span class="text-muted-foreground tabular-nums">{{ formatBytes(file.sizeBytes) }}</span>
                </span>
                <button
                  hlmBtn
                  variant="ghost"
                  size="icon-xs"
                  type="button"
                  class="shrink-0 text-muted-foreground pointer-coarse:size-11"
                  [disabled]="disabled()"
                  [attr.aria-label]="words().removeFile(file.name)"
                  (click)="removeAttachment(file.id)"
                >
                  <ng-icon name="lucideX" aria-hidden="true" />
                </button>
              </li>
            }
          }
        </ul>
      }

      <textarea
        #field
        rows="1"
        class="block field-sizing-content max-h-48 min-h-10 w-full resize-none bg-transparent px-4 pt-3 pb-1 text-base/6 caret-(--ai) outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:min-h-11"
        [attr.aria-label]="label()"
        [attr.aria-describedby]="hintId"
        [placeholder]="placeholder()"
        [disabled]="disabled()"
        [value]="value()"
        (input)="value.set(field.value)"
        (keydown.enter)="onEnter($event)"
        (paste)="onPaste($event)"
      ></textarea>

      <div class="flex items-center gap-1 p-2.5">
        @if (allowAttachments()) {
          <input
            #picker
            type="file"
            class="hidden"
            multiple
            tabindex="-1"
            aria-hidden="true"
            [accept]="accept()"
            (change)="onPicked(picker)"
          />
          <button
            hlmBtn
            variant="ghost"
            size="icon-sm"
            type="button"
            class="rounded-full text-muted-foreground pointer-coarse:size-11"
            [attr.aria-label]="words().attach"
            [disabled]="disabled()"
            (click)="picker.click()"
          >
            <ng-icon name="lucidePlus" class="icon-5" aria-hidden="true" />
          </button>
        }
        @for (tool of tools(); track tool.id) {
          @let on = activeTools().includes(tool.id);
          <!-- The words leave narrow composers, but stay the name of the button. -->
          <button
            hlmBtn
            variant="ghost"
            size="sm"
            type="button"
            class="rounded-full font-normal pointer-coarse:min-h-11 pointer-coarse:min-w-11"
            [class]="on ? 'border border-(--ai) bg-ai-soft text-foreground' : 'border border-transparent text-muted-foreground'"
            [disabled]="disabled()"
            [attr.aria-pressed]="on"
            (click)="toggleTool(tool.id)"
          >
            <ng-icon [svg]="tool.icon" aria-hidden="true" />
            <span class="@max-md:sr-only">{{ tool.label }}</span>
          </button>
        }
        <span class="flex-1"></span>
        @let pct = contextPercent();
        @if (pct !== null) {
          <div
            class="me-1 flex items-center gap-1.5 text-xs text-muted-foreground @max-md:hidden"
            role="meter"
            aria-valuemin="0"
            aria-valuemax="100"
            [attr.aria-valuenow]="pct"
            [attr.aria-valuetext]="pct + '%'"
            [attr.aria-label]="words().contextUsage"
          >
            <span class="h-1.5 w-10 overflow-hidden rounded-full bg-card" aria-hidden="true">
              <span
                class="block h-full rounded-full transition-all duration-(--duration-base) ease-standard"
                [class]="pct >= 95 ? 'bg-danger' : pct >= 80 ? 'bg-warning' : 'bg-ai'"
                [style.width.%]="pct"
              ></span>
            </span>
            <span class="tabular-nums">{{ pct }}%</span>
          </div>
        }
        @if (models().length > 0) {
          <button
            hlmBtn
            variant="ghost"
            size="sm"
            type="button"
            class="min-w-0 rounded-full font-normal text-muted-foreground pointer-coarse:min-h-11"
            align="end"
            [disabled]="disabled()"
            [attr.aria-label]="words().model(modelName())"
            [hlmDropdownMenuTrigger]="modelMenu"
          >
            @if (activeModel()?.icon; as logo) {
              <ng-icon [svg]="logo" aria-hidden="true" />
            }
            <span class="truncate">{{ modelName() }}</span>
            <ng-icon name="lucideChevronDown" aria-hidden="true" />
          </button>
          <ng-template #modelMenu>
            <hlm-dropdown-menu class="w-64">
              <hlm-dropdown-menu-group>
                @for (option of models(); track option.id) {
                  <button
                    hlmDropdownMenuRadio
                    type="button"
                    [checked]="option.id === activeModel()?.id"
                    [keepOpen]="false"
                    (triggered)="modelId.set(option.id)"
                  >
                    <hlm-dropdown-menu-radio-indicator />
                    @if (option.icon) {
                      <ng-icon [svg]="option.icon" class="icon-4 shrink-0" aria-hidden="true" />
                    }
                    <span class="grid">
                      {{ option.name }}
                      @if (option.description) {
                        <span class="text-muted-foreground">{{ option.description }}</span>
                      }
                    </span>
                  </button>
                }
              </hlm-dropdown-menu-group>
            </hlm-dropdown-menu>
          </ng-template>
        }

        <!-- One button in one place, so focus and layout stay when a reply starts or ends. -->
        <button
          hlmBtn
          size="icon-sm"
          class="ms-1 rounded-full bg-ai text-ai-foreground hover:bg-ai/90 pointer-coarse:size-11"
          [type]="streaming() ? 'button' : 'submit'"
          [disabled]="disabled() || (!streaming() && !canSend())"
          [attr.aria-label]="streaming() ? words().stop : words().send"
          (click)="onAction($event)"
        >
          <span class="relative grid size-4 place-items-center" aria-hidden="true">
            <ng-icon
              name="lucideArrowUp"
              class="absolute transition-[opacity,scale] duration-(--duration-base) ease-standard"
              [class]="streaming() ? 'scale-50 opacity-0' : ''"
            />
            <ng-icon
              name="lucideSquare"
              class="absolute transition-[opacity,scale] duration-(--duration-base) ease-standard [&_svg]:fill-current"
              [class]="streaming() ? '' : 'scale-50 opacity-0'"
            />
          </span>
        </button>
      </div>
    </form>

    <!-- A problem replaces the hint, so nothing below moves. -->
    <p
      [id]="hintId"
      class="mt-2 flex min-h-5 items-start gap-1.5 text-sm"
      [class]="problem() ? 'text-danger' : 'text-muted-foreground'"
      aria-live="polite"
    >
      @if (problem(); as message) {
        <ng-icon name="lucideCircleAlert" class="mt-0.5 icon-4 shrink-0" aria-hidden="true" />
        {{ message }}
      } @else {
        {{ hint() }}
      }
    </p>
  `,
})
export class ArcPromptInput {
  /** Accessible name of the text field. */
  readonly label = input('Message');
  /** Text shown while the field is empty. */
  readonly placeholder = input('Ask a question');
  /** Help shown under the field. Problems replace it. */
  readonly hint = input('Enter sends, Shift+Enter adds a line.');
  /** `'streaming'` while a reply is being written, which turns send into stop. */
  readonly status = input<'ready' | 'streaming'>('ready');
  /** Turns off the whole composer. */
  readonly disabled = input(false);
  /** Models to choose from. The picker is hidden when empty. */
  readonly models = input<readonly PromptModel[]>([]);
  /** Tools people can turn on for a prompt, such as web search. */
  readonly tools = input<readonly PromptTool[]>([]);
  /** Lets people attach files. */
  readonly allowAttachments = input(true);
  /** Accepted file extensions or MIME types, as in a file input. Empty accepts everything. */
  readonly accept = input('');
  /** Most files per prompt. */
  readonly maxFiles = input(5);
  /** Largest size per file in megabytes. */
  readonly maxSizeMb = input(10);
  /** Starter prompts above the field. They hide while there is text, and keep their room. */
  readonly suggestions = input<readonly string[]>([]);
  /** Shows how full the context is, where there is room. Hidden when `null`. */
  readonly contextUsage = input<{ readonly used: number; readonly limit: number } | null>(null);
  /** Your own words, for example in another language. */
  readonly labels = input<Partial<PromptInputLabels>>({});

  /** Prompt text (two-way bindable). Cleared after sending. */
  readonly value = model('');
  /** A passage the prompt is about, such as text selected in a reply (two-way bindable). Cleared after sending. */
  readonly quote = model<string | null>(null);
  /** Attached files (two-way bindable). Cleared after sending. */
  readonly attachments = model<readonly PromptAttachment[]>([]);
  /** Id of the chosen model (two-way bindable). The first model is used when empty. */
  readonly modelId = model<string | null>(null);

  /** Ids of the tools that are on (two-way bindable). They stay on after sending. */
  readonly activeTools = model<readonly string[]>([]);

  /** Emitted with the prompt when the user sends it. */
  readonly send = output<PromptSubmission>();
  /** Emitted when the user stops the reply. */
  readonly stop = output<void>();

  private readonly field = viewChild.required<ElementRef<HTMLTextAreaElement>>('field');
  private readonly objectUrls = new Set<string>();
  protected readonly hintId = `arc-prompt-hint-${nextId++}`;
  protected readonly words = computed<PromptInputLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly dragging = signal(false);
  protected readonly problem = signal<string | null>(null);

  protected readonly streaming = computed(() => this.status() === 'streaming');
  protected readonly canSend = computed(
    () => this.value().trim() !== '' || this.attachments().length > 0,
  );
  protected readonly activeModel = computed(
    () => this.models().find((option) => option.id === this.modelId()) ?? this.models()[0],
  );
  protected readonly modelName = computed(() => this.activeModel()?.name ?? '');
  protected readonly contextPercent = computed(() => {
    const usage = this.contextUsage();
    if (!usage || usage.limit <= 0) return null;
    return Math.max(0, Math.min(100, Math.round((usage.used / usage.limit) * 100)));
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.revokeAllUrls());
  }

  /** Moves focus to the text field. */
  focus(): void {
    this.field().nativeElement.focus();
  }

  protected applySuggestion(prompt: string): void {
    if (this.disabled()) return;
    this.value.set(prompt);
    this.focus();
  }

  protected onEnter(event: Event): void {
    const { shiftKey, isComposing } = event as KeyboardEvent;
    // Enter also confirms a word in Japanese, Chinese and Korean input.
    if (shiftKey || isComposing) return;
    event.preventDefault();
    this.submit();
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submit();
  }

  protected onAction(event: Event): void {
    if (!this.streaming()) return;
    // The button turns back into a submit button, which must not send the draft.
    event.preventDefault();
    this.stop.emit();
  }

  protected removeQuote(): void {
    this.quote.set(null);
    this.focus();
  }

  protected toggleTool(id: string): void {
    this.activeTools.update((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));
  }

  protected onPicked(picker: HTMLInputElement): void {
    this.addFiles(Array.from(picker.files ?? []));
    // Lets the same file be picked again after it was removed.
    picker.value = '';
  }

  protected onPaste(event: ClipboardEvent): void {
    const files = Array.from(event.clipboardData?.files ?? []);
    if (files.length === 0 || !this.allowAttachments()) return;
    event.preventDefault();
    this.addFiles(files);
  }

  protected onDragOver(event: DragEvent): void {
    if (this.disabled() || !this.allowAttachments()) return;
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    this.dragging.set(true);
  }

  protected onDrop(event: DragEvent): void {
    this.dragging.set(false);
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length === 0 || this.disabled() || !this.allowAttachments()) return;
    event.preventDefault();
    this.addFiles(files);
  }

  protected removeAttachment(id: string): void {
    const target = this.attachments().find((file) => file.id === id);
    this.revokeUrl(target?.previewUrl);
    this.problem.set(null);
    this.attachments.update((files) => files.filter((file) => file.id !== id));
    this.focus();
  }

  protected formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    return kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
  }

  private submit(): void {
    if (this.disabled() || this.streaming() || !this.canSend()) return;
    this.send.emit({
      text: this.value().trim(),
      attachments: this.attachments(),
      modelId: this.activeModel()?.id ?? null,
      toolIds: this.activeTools(),
      ...(this.quote() ? { quote: this.quote()! } : {}),
    });
    this.quote.set(null);
    this.value.set('');
    this.attachments.set([]);
    this.problem.set(null);
  }

  private addFiles(files: readonly File[]): void {
    const added: PromptAttachment[] = [];
    let problem: string | null = null;
    for (const file of files) {
      if (!this.isAccepted(file)) {
        problem = this.words().notAccepted(file.name, this.accept());
      } else if (file.size > this.maxSizeMb() * 1024 * 1024) {
        problem = this.words().tooLarge(file.name, this.maxSizeMb());
      } else if (this.attachments().length + added.length >= this.maxFiles()) {
        problem = this.words().tooMany(this.maxFiles());
        break;
      } else {
        const previewUrl = this.createPreviewUrl(file);
        added.push({
          id: `file-${nextId++}`,
          name: file.name,
          sizeBytes: file.size,
          file,
          ...(previewUrl ? { previewUrl } : {}),
        });
      }
    }
    this.problem.set(problem);
    if (added.length > 0) this.attachments.update((current) => [...current, ...added]);
  }

  /** A picture the browser cannot show, such as HEIC, becomes a plain file. */
  protected dropPreview(id: string): void {
    this.revokeUrl(this.attachments().find((file) => file.id === id)?.previewUrl);
    this.attachments.update((files) => files.map((file) => (file.id === id ? { ...file, previewUrl: undefined } : file)));
  }

  private createPreviewUrl(file: File): string | undefined {
    if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return undefined;
    const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|avif|svg)$/i.test(file.name);
    if (!isImage) return undefined;
    try {
      const url = URL.createObjectURL(file);
      this.objectUrls.add(url);
      return url;
    } catch {
      return undefined;
    }
  }

  private revokeUrl(url?: string): void {
    if (!url || !this.objectUrls.has(url)) return;
    URL.revokeObjectURL(url);
    this.objectUrls.delete(url);
  }

  private revokeAllUrls(): void {
    for (const url of this.objectUrls) URL.revokeObjectURL(url);
    this.objectUrls.clear();
  }

  /** The browser checks `accept` only in its own dialog, not for dropped or pasted files. */
  private isAccepted(file: File): boolean {
    const rules = this.accept()
      .toLowerCase()
      .split(',')
      .map((rule) => rule.trim())
      .filter(Boolean);
    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();
    return (
      rules.length === 0 ||
      rules.some((rule) =>
        rule.startsWith('.')
          ? name.endsWith(rule)
          : rule.endsWith('/*')
            ? type.startsWith(rule.slice(0, -1))
            : type === rule,
      )
    );
  }
}
