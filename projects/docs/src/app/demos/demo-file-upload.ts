import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { HlmButtonImports, HlmCardImports, HlmSkeletonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideFile, lucideUpload, lucideX } from '@ng-icons/lucide';

export interface UploadFileItem {
  readonly id: string;
  readonly name: string;
  readonly sizeBytes: number;
  readonly progress: number;
  readonly status: 'queued' | 'uploading' | 'complete' | 'error';
  readonly error?: string;
}

const DEMO_FILES: readonly UploadFileItem[] = [
  {
    id: 'd1',
    name: 'brand-guidelines.pdf',
    sizeBytes: 2_300_000,
    progress: 100,
    status: 'complete',
  },
  { id: 'd2', name: 'customer-import.csv', sizeBytes: 860_000, progress: 45, status: 'uploading' },
  {
    id: 'd3',
    name: 'product-tour.mov',
    sizeBytes: 6_100_000,
    progress: 0,
    status: 'error',
    error: 'Connection lost',
  },
];

/**
 * Independently authored demo-only preview for the `file-upload` docs page and templates.
 * Chosen files never leave the browser. Isolated from the private Pro `ArcFileUpload`.
 */
@Component({
  selector: 'app-demo-file-upload',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCardImports, HlmSkeletonImports, NgIcon],
  providers: [provideIcons({ lucideFile, lucideUpload, lucideX })],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard>
      <div hlmCardHeader>
        <h2 hlmCardTitle class="text-sm font-semibold">{{ title() }}</h2>
        @if (description()) {
          <p hlmCardDescription>{{ description() }}</p>
        }
      </div>
      <div hlmCardContent class="grid gap-4">
        @if (loading()) {
          <div class="grid gap-4" role="status" aria-busy="true" aria-label="Loading files">
            <hlm-skeleton class="h-44 w-full" />
            <hlm-skeleton class="h-12 w-full" />
            <hlm-skeleton class="h-12 w-full" />
          </div>
        } @else {
        <div
          class="grid justify-items-center gap-2 rounded-md border border-dashed border-input p-6 text-center transition-colors duration-(--duration-fast)"
          [class.bg-accent]="hovering()"
          (dragover)="$event.preventDefault(); hovering.set(true)"
          (dragleave)="hovering.set(false)"
          (drop)="onDrop($event)"
        >
          <ng-icon name="lucideUpload" class="icon-muted-foreground" aria-hidden="true" />
          <p class="text-sm font-medium">{{ full() ? 'The list is full' : multiple() ? 'Drop files here' : 'Drop a file here' }}</p>
          <p class="text-sm text-muted-foreground">{{ full() ? 'Remove a file to add another.' : rules() }}</p>
          <button hlmBtn type="button" variant="outline" size="sm" [disabled]="full()" (click)="picker.click()">
            Browse files
          </button>
          <input
            #picker
            type="file"
            [multiple]="multiple()"
            [accept]="accept()"
            class="hidden"
            aria-label="Choose files"
            (change)="onPick(picker)"
          />
        </div>

        <ul class="divide-y divide-border">
          @for (file of files(); track file.id) {
            <li class="flex items-center min-h-16 gap-3 py-3 text-sm">
              <ng-icon
                name="lucideFile"
                class="shrink-0 icon-muted-foreground"
                aria-hidden="true"
              />
              <div class="min-w-0 flex-1">
                <p class="truncate font-medium">{{ file.name }}</p>
                @if (file.status === 'uploading') {
                  <div
                    class="mt-2 h-1 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    [attr.aria-valuenow]="file.progress"
                    [attr.aria-label]="'Uploading ' + file.name"
                  >
                    <div
                      class="h-full rounded-full bg-primary"
                      [style.width.%]="file.progress"
                    ></div>
                  </div>
                } @else {
                  <p
                    class="text-sm"
                    [class]="file.status === 'error' ? 'text-danger' : 'text-muted-foreground'"
                  >
                    {{
                      file.status === 'error'
                        ? file.error
                        : megabytes(file.sizeBytes) + ', ' + (file.status === 'complete' ? 'uploaded' : 'waiting')
                    }}
                  </p>
                }
              </div>
              @if (file.status === 'error' && file.sizeBytes <= maxSizeMb() * 1_000_000) {
                <button hlmBtn type="button" variant="outline" size="xs" (click)="again(file)">
                  Retry
                </button>
              }
              <button
                hlmBtn
                type="button"
                variant="ghost"
                size="icon"
                [attr.aria-label]="'Remove ' + file.name"
                (click)="drop(file)"
              >
                <ng-icon name="lucideX" aria-hidden="true" />
              </button>
            </li>
          } @empty {
            <li class="py-4 text-center text-sm text-muted-foreground">
              {{ emptyHint() }}
            </li>
          }
        </ul>
        }
      </div>
    </section>
  `,
})
export class DemoFileUpload {
  /** Card heading. */
  readonly title = input('Upload files');
  /** Supporting text under the heading. */
  readonly description = input<string>();
  /** Accepted file endings. */
  readonly accept = input('.pdf,.png,.jpg,.csv');
  /** Allows several files at once. */
  readonly multiple = input(true);
  /** Largest file in megabytes. */
  readonly maxSizeMb = input(10);
  /** Most files in the list. */
  readonly maxFiles = input(5);
  /** Placeholder instead of the list. */
  readonly loading = input(false);
  /** Text of the empty list. */
  readonly emptyHint = input('Files you add will appear here.');
  /** Listed files. */
  readonly files = model<readonly UploadFileItem[]>(DEMO_FILES);

  /** Emits accepted files, ready to upload. */
  readonly filesAdded = output<readonly File[]>();
  /** Emits the removed file. */
  readonly fileRemove = output<UploadFileItem>();
  /** Emits the file to upload again. */
  readonly fileRetry = output<UploadFileItem>();

  protected readonly full = computed(() => this.files().length >= this.maxFiles());
  protected readonly rules = computed(() => {
    const kinds = this.accept().split(',').map((kind) => kind.trim().replace('.', '').toUpperCase());
    return `${kinds.join(', ')} up to ${this.maxSizeMb()} MB`;
  });
  protected readonly hovering = signal(false);
  private added = 0;

  protected onPick(picker: HTMLInputElement): void {
    this.append(picker.files);
    picker.value = '';
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.hovering.set(false);
    this.append(event.dataTransfer?.files ?? null);
  }

  protected again(file: UploadFileItem): void {
    this.fileRetry.emit(file);
    this.files.update((list) =>
      list.map((f) =>
        f.id === file.id ? { ...f, status: 'complete', progress: 100, error: undefined } : f,
      ),
    );
  }

  protected drop(file: UploadFileItem): void {
    this.files.update((list) => list.filter((f) => f.id !== file.id));
    this.fileRemove.emit(file);
  }

  protected megabytes(bytes: number): string {
    return `${(bytes / 1_000_000).toFixed(1)} MB`;
  }

  private append(chosen: FileList | null): void {
    const room = this.multiple() ? this.maxFiles() - this.files().length : 1;
    const picked = Array.from(chosen ?? []).slice(0, Math.max(0, room));
    const items = picked.map((file): UploadFileItem => {
      const tooBig = file.size > this.maxSizeMb() * 1_000_000;
      return {
        id: `added-${++this.added}`,
        name: file.name,
        sizeBytes: file.size,
        progress: tooBig ? 0 : 100,
        status: tooBig ? 'error' : 'complete',
        error: tooBig ? `Larger than ${this.maxSizeMb()} MB` : undefined,
      };
    });
    if (!items.length) return;
    this.files.update((list) => [...items, ...list]);
    this.filesAdded.emit(picked.filter((file) => file.size <= this.maxSizeMb() * 1_000_000));
  }
}
