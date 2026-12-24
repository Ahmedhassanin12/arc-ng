import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCommandImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMail, lucidePlus, lucideSettings } from '@ng-icons/lucide';

@Component({
  selector: 'app-command-shortcuts-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCommandImports, NgIcon],
  providers: [provideIcons({ lucideMail, lucidePlus, lucideSettings })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-command class="h-auto w-full max-w-sm border border-border">
      <hlm-command-input placeholder="Type a command" />
      <hlm-command-list>
        <hlm-command-group>
          <hlm-command-group-label>Create</hlm-command-group-label>
          <button hlmCommandItem value="new invoice">
            <ng-icon name="lucidePlus" aria-hidden="true" />
            New invoice
            <hlm-command-shortcut>⌘N</hlm-command-shortcut>
          </button>
          <button hlmCommandItem value="send reminder">
            <ng-icon name="lucideMail" aria-hidden="true" />
            Send reminder
            <hlm-command-shortcut>⌘R</hlm-command-shortcut>
          </button>
        </hlm-command-group>
        <hlm-command-separator />
        <hlm-command-group>
          <hlm-command-group-label>Workspace</hlm-command-group-label>
          <button hlmCommandItem value="settings">
            <ng-icon name="lucideSettings" aria-hidden="true" />
            Settings
            <hlm-command-shortcut>⌘,</hlm-command-shortcut>
          </button>
          <button hlmCommandItem value="audit log" disabled>Audit log (Business plan)</button>
        </hlm-command-group>
      </hlm-command-list>
    </hlm-command>
  `,
})
export class CommandShortcutsExample {}
