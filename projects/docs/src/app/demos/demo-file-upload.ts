import { ChangeDetectionStrategy, Component, input, model, signal } from '@angular/core';
import { HlmButtonImports, HlmCardImports } from '@arc-ng/ui';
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

const DEMO_LIMIT_MB = 10;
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
  imports: [HlmButtonImports, HlmCardImports, NgIcon],
  providers: [provideIcons({ lucideFile, lucideUpload, lucideX })],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard>
      <div hlmCardHeader>
        <h2 hlmCardTitle>{{ title() }}</h2>
        <p hlmCardDescription>{{ description() }}</p>
      </div>
      <div hlmCardContent class="grid gap-4">
        <div
          class="grid justify-items-center gap-2 rounded-md border border-dashed border-input p-6 text-center transition-colors"
          [class.bg-accent]="hovering()"
          (dragover)="$event.preventDefault(); hovering.set(true)"
          (dragleave)="hovering.set(false)"
          (drop)="onDrop($event)"
        >
          <ng-icon name="lucideUpload" class="text-muted-foreground" aria-hidden="true" />
          <p class="text-sm">Drop files here, up to {{ limit }} MB each</p>
          <button hlmBtn type="button" variant="outline" size="sm" (click)="picker.click()">
            Browse files
          </button>
          <input
            #picker
            type="file"
            multiple
            class="hidden"
            aria-label="Choose files"
            (change)="onPick(picker)"
          />
          <p class="text-sm text-muted-foreground">Demo only: files stay in your browser.</p>
        </div>

        <ul class="divide-y">
          @for (file of files(); track file.id) {
            <li class="flex items-center min-h-16 gap-3 py-3 text-sm">
              <ng-icon
                name="lucideFile"
                class="shrink-0 text-muted-foreground"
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
                        : megabytes(file.sizeBytes) + ', ' + file.status
                    }}
                  </p>
                }
              </div>
              @if (file.status === 'error' && file.sizeBytes <= limit * 1_000_000) {
                <button hlmBtn type="button" variant="outline" size="xs" (click)="finish(file.id)">
                  Retry
                </button>
              }
              <button
                hlmBtn
                type="button"
                variant="ghost"
                size="icon"
                [attr.aria-label]="'Remove ' + file.name"
                (click)="drop(file.id)"
              >
                <ng-icon name="lucideX" aria-hidden="true" />
              </button>
            </li>
          } @empty {
            <li class="py-4 text-center text-sm text-muted-foreground">
              Files you add will appear here.
            </li>
          }
        </ul>
      </div>
    </section>
  `,
})
export class DemoFileUpload {
  /** Card heading. */
  readonly title = input('Upload files');
  /** Supporting text under the heading. */
  readonly description = input('Attach documents to this workspace.');
  /** Listed files. */
  readonly files = model<readonly UploadFileItem[]>(DEMO_FILES);

  protected readonly limit = DEMO_LIMIT_MB;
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

  protected finish(id: string): void {
    this.files.update((list) =>
      list.map((f) =>
        f.id === id ? { ...f, status: 'complete', progress: 100, error: undefined } : f,
      ),
    );
  }

  protected drop(id: string): void {
    this.files.update((list) => list.filter((f) => f.id !== id));
  }

  protected megabytes(bytes: number): string {
    return `${(bytes / 1_000_000).toFixed(1)} MB`;
  }

  private append(chosen: FileList | null): void {
    const items = Array.from(chosen ?? []).map((file): UploadFileItem => {
      const tooBig = file.size > DEMO_LIMIT_MB * 1_000_000;
      return {
        id: `added-${++this.added}`,
        name: file.name,
        sizeBytes: file.size,
        progress: tooBig ? 0 : 100,
        status: tooBig ? 'error' : 'complete',
        error: tooBig ? `Larger than ${DEMO_LIMIT_MB} MB` : undefined,
      };
    });
    this.files.update((list) => [...items, ...list]);
  }
}
