import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ArcCopyButton } from '@arc-ng/ui';

/** One terminal command with a copy button. */
@Component({
  selector: 'app-install-command',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton],
  host: { class: 'inline-flex max-w-full items-center gap-2 rounded-md border border-border bg-card py-1 ps-3 pe-1' },
  template: `
    <code class="min-w-0 truncate text-sm">{{ command() }}</code>
    <arc-copy-button [value]="command()" variant="ghost" size="sm" [ariaLabel]="'Copy ' + command()" />
  `,
})
export class InstallCommand {
  /** Command to show and copy. */
  readonly command = input.required<string>();
}
