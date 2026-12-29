import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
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
    <form
      class="rounded-xl bg-card text-card-foreground transition-colors duration-(--duration-fast) has-[textarea:focus-visible]:border-ai has-[textarea:focus-visible]:ring-1 has-[textarea:focus-visible]:ring-ai"
      [class]="dragging() ? 'border border-primary bg-muted' : 'border border-input'"
      (submit)="onSubmit($event)"
      (dragover)="onDragOver($event)"
      (dragleave)="dragging.set(false)"
      (drop)="onDrop($event)"
    >
      @if (quote(); as passage) {
        <div class="m-2 mb-0 flex items-center gap-2 rounded-lg bg-ai-soft py-1 ps-3 pe-1 text-sm">
          <ng-icon name="lucideQuote" class="icon-4 shrink-0 text-ai" aria-hidden="true" />
          <span class="min-w-0 flex-1 truncate"><span class="sr-only">About: </span>{{ passage }}</span>
          <button hlmBtn variant="ghost" size="icon-xs" type="button" class="pointer-coarse:size-11" aria-label="Remove the quote" [disabled]="disabled()" (click)="removeQuote()">
            <ng-icon name="lucideX" aria-hidden="true" />
          </button>
        </div>
      }
      @if (attachments().length > 0) {
        <ul class="flex flex-wrap gap-2 px-3 pt-3" aria-label="Attached files">
          @for (file of attachments(); track file.id) {
            <li class="flex max-w-full min-w-0 items-center gap-3 rounded-lg border border-border p-2 text-sm/5">
              <span class="grid size-9 shrink-0 place-items-center rounded-md bg-muted" aria-hidden="true">
                <ng-icon name="lucideFile" class="icon-4 icon-muted-foreground" />
              </span>
              <span class="grid min-w-0">
                <span class="truncate font-medium">{{ file.name }}</span>
                <span class="text-muted-foreground tabular-nums">{{ formatBytes(file.sizeBytes) }}</span>
              </span>
              <button
                hlmBtn
                variant="ghost"
                size="icon-xs"
                type="button"
                class="self-start text-muted-foreground pointer-coarse:size-11"
                [disabled]="disabled()"
                [attr.aria-label]="'Remove ' + file.name"
                (click)="removeAttachment(file.id)"
              >
                <ng-icon name="lucideX" aria-hidden="true" />
              </button>
            </li>
          }
        </ul>
      }

      <textarea
        #field
        rows="2"
        class="block field-sizing-content max-h-48 min-h-18 w-full resize-none bg-transparent px-4 pt-4 pb-1 text-base/6 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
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
            aria-label="Attach files"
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
            [class]="on ? 'border border-input bg-accent text-foreground' : 'border border-transparent text-muted-foreground'"
            [disabled]="disabled()"
            [attr.aria-pressed]="on"
            (click)="toggleTool(tool.id)"
          >
            <ng-icon [svg]="tool.icon" aria-hidden="true" />
            <span class="@max-md:sr-only">{{ tool.label }}</span>
          </button>
        }
        <span class="flex-1"></span>
        @if (models().length > 0) {
          <button
            hlmBtn
            variant="ghost"
            size="sm"
            type="button"
            class="min-w-0 rounded-full font-normal text-muted-foreground pointer-coarse:min-h-11"
            align="end"
            [disabled]="disabled()"
            [attr.aria-label]="'Model: ' + modelName()"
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
          [attr.aria-label]="streaming() ? 'Stop the reply' : 'Send'"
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
  protected readonly hintId = `arc-prompt-hint-${nextId++}`;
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

  /** Moves focus to the text field. */
  focus(): void {
    this.field().nativeElement.focus();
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
        problem = `"${file.name}" cannot be attached. Choose ${this.accept()}.`;
      } else if (file.size > this.maxSizeMb() * 1024 * 1024) {
        problem = `"${file.name}" is over ${this.maxSizeMb()} MB. Choose a smaller file.`;
      } else if (this.attachments().length + added.length >= this.maxFiles()) {
        problem = `You can attach ${this.maxFiles()} ${this.maxFiles() === 1 ? 'file' : 'files'} at most. Remove one to add another.`;
        break;
      } else {
        added.push({ id: `file-${nextId++}`, name: file.name, sizeBytes: file.size, file });
      }
    }
    this.problem.set(problem);
    if (added.length > 0) this.attachments.update((current) => [...current, ...added]);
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
