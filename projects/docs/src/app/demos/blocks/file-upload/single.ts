import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoFileUpload, type UploadFileItem } from '../../demo-file-upload';

@Component({
  selector: 'app-file-upload-single-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoFileUpload],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-file-upload title="Company logo" description="Shown on invoices and emails." accept=".png,.svg" emptyHint="No logo yet. Invoices show your name." [multiple]="false" [maxFiles]="1" [maxSizeMb]="2" [(files)]="files" />
  `,
})
export class FileUploadSingleExample {
  protected readonly files = signal<readonly UploadFileItem[]>([]);
}
