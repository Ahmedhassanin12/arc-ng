import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcCopyButton } from '@arc-ng/ui';

@Component({
  selector: 'app-copy-button-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-copy-button value="INV-2041" label="Copy invoice number" size="sm" />
  `,
})
export class CopyButtonDefaultExample {}
