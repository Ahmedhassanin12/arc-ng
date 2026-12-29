import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAlertDialogImports, HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-alert-dialog-delete-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAlertDialogImports, HlmButtonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-alert-dialog>
      <button hlmBtn variant="destructive" type="button" hlmAlertDialogTrigger>Delete project</button>
      <hlm-alert-dialog-content *hlmAlertDialogPortal="let ctx">
        <hlm-alert-dialog-header>
          <h2 hlmAlertDialogTitle>Delete "Website relaunch"?</h2>
          <p hlmAlertDialogDescription>Its 14 tasks and 3 files are deleted too. You cannot undo this.</p>
        </hlm-alert-dialog-header>
        <hlm-alert-dialog-footer>
          <button hlmBtn variant="outline" type="button" hlmAlertDialogCancel>Keep project</button>
          <button hlmBtn variant="destructive-soft" type="button" (click)="ctx.close()">Delete project</button>
        </hlm-alert-dialog-footer>
      </hlm-alert-dialog-content>
    </hlm-alert-dialog>
  `,
})
export class AlertDialogDeleteExample {}
