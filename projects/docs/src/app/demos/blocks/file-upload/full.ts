import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoFileUpload, type UploadFileItem } from '../../demo-file-upload';

@Component({
  selector: 'app-file-upload-full-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoFileUpload],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-file-upload title="Contract" [maxFiles]="1" [(files)]="files" />
  `,
})
export class FileUploadFullExample {
  protected readonly files = signal<readonly UploadFileItem[]>([{ id: '1', name: 'signed-contract.pdf', sizeBytes: 640_000, progress: 100, status: 'complete' }]);
}
