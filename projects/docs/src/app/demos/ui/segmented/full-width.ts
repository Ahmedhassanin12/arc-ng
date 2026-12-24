import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcSegmented } from '@arc-ng/ui';

@Component({
  selector: 'app-segmented-full-width-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSegmented],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="w-full max-w-sm">
      <arc-segmented class="w-full" [options]="roles" [(value)]="role" label="Role" />
    </div>
  `,
})
export class SegmentedFullWidthExample {
  protected readonly roles = [
    { value: 'viewer', label: 'Viewer' },
    { value: 'editor', label: 'Editor' },
    { value: 'admin', label: 'Admin' },
  ];
  protected readonly role = signal<string | undefined>('editor');
}
