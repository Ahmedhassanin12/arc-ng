import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmAlertDialogImports, HlmButtonImports, HlmInputImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-alert-dialog-typed-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAlertDialogImports, HlmButtonImports, HlmInputImports, HlmLabelImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-alert-dialog (closed)="typed.set('')">
      <button hlmBtn variant="destructive" type="button" hlmAlertDialogTrigger>Delete workspace</button>
      <hlm-alert-dialog-content *hlmAlertDialogPortal="let ctx">
        <hlm-alert-dialog-header>
          <h2 hlmAlertDialogTitle>Delete the Northwind workspace?</h2>
          <p hlmAlertDialogDescription>Every project in it is deleted. You cannot undo this.</p>
        </hlm-alert-dialog-header>
        <div class="grid gap-2">
          <label hlmLabel for="workspace-to-delete">Type northwind to confirm</label>
          <input hlmInput #name id="workspace-to-delete" type="text" autocomplete="off" (input)="typed.set(name.value)" />
        </div>
        <hlm-alert-dialog-footer>
          <button hlmBtn variant="outline" type="button" hlmAlertDialogCancel>Keep workspace</button>
          <button hlmBtn variant="destructive-soft" type="button" [disabled]="typed() !== 'northwind'" (click)="ctx.close()">
            Delete workspace
          </button>
        </hlm-alert-dialog-footer>
      </hlm-alert-dialog-content>
    </hlm-alert-dialog>
  `,
})
export class AlertDialogTypedExample {
  protected readonly typed = signal('');
}
