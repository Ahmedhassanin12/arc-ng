import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoFileUpload } from '../../demo-file-upload';

@Component({
  selector: 'app-file-upload-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoFileUpload],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-file-upload title="Attachments" [loading]="true" />
  `,
})
export class FileUploadLoadingExample {}
