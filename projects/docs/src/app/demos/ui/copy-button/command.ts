import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcCopyButton } from '@arc-ng/ui';

@Component({
  selector: 'app-copy-button-command-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex items-center gap-2 rounded-md border border-border bg-card py-1.5 ps-3 pe-1.5">
      <code class="text-sm">npx arc-ng init</code>
      <arc-copy-button value="npx arc-ng init" variant="ghost" />
    </div>
  `,
})
export class CopyButtonCommandExample {}
