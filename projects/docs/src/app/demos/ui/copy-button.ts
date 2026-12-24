import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcCopyButton } from '@arc-ng/ui';

@Component({
  selector: 'app-copy-button-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton],
  template: `
    <div class="flex items-center gap-2 rounded-md border border-border bg-card py-1.5 ps-3 pe-1.5">
      <code class="text-sm">npx arc-ng add copy-button</code>
      <arc-copy-button value="npx arc-ng add copy-button" variant="ghost" />
    </div>
  `,
})
export class CopyButtonDemo {}
