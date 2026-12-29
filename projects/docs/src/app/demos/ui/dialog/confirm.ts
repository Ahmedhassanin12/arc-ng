import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmDialogImports } from '@arc-ng/ui';

@Component({
  selector: 'app-dialog-confirm-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDialogImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-dialog>
      <button hlmBtn variant="destructive" type="button" hlmDialogTrigger>Delete project</button>
      <hlm-dialog-content *hlmDialogPortal="let ctx" [showCloseButton]="false">
        <hlm-dialog-header>
          <h2 hlmDialogTitle>Delete "Website relaunch"?</h2>
          <p hlmDialogDescription>Its 14 tasks and 3 files are deleted too. You cannot undo this.</p>
        </hlm-dialog-header>
        <hlm-dialog-footer>
          <button hlmBtn variant="outline" type="button" hlmDialogClose>Keep project</button>
          <button hlmBtn variant="destructive-soft" type="button" (click)="ctx.close()">Delete project</button>
        </hlm-dialog-footer>
      </hlm-dialog-content>
    </hlm-dialog>
  `,
})
export class DialogConfirmExample {}
