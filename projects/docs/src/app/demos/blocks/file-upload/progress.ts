import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoFileUpload, type UploadFileItem } from '../../demo-file-upload';

@Component({
  selector: 'app-file-upload-progress-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoFileUpload],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-file-upload title="Attachments" [(files)]="files" />
  `,
})
export class FileUploadProgressExample {
  protected readonly files = signal<readonly UploadFileItem[]>([
    { id: '1', name: 'customer-import.csv', sizeBytes: 860_000, progress: 45, status: 'uploading' },
    { id: '2', name: 'logo.png', sizeBytes: 120_000, progress: 0, status: 'queued' },
    { id: '3', name: 'brand-guidelines.pdf', sizeBytes: 2_300_000, progress: 100, status: 'complete' },
    { id: '4', name: 'contract.pdf', sizeBytes: 640_000, progress: 0, status: 'error', error: 'The connection was lost' },
  ]);
}
