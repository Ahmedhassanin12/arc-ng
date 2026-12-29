import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmAlertDialogImports, HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-alert-dialog-pending-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAlertDialogImports, HlmButtonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-alert-dialog [disableClose]="removing()">
      <button hlmBtn variant="destructive" type="button" hlmAlertDialogTrigger>Remove member</button>
      <hlm-alert-dialog-content *hlmAlertDialogPortal="let ctx">
        <hlm-alert-dialog-header>
          <h2 hlmAlertDialogTitle>Remove Liam from the team?</h2>
          <p hlmAlertDialogDescription>They lose access to every project at once.</p>
        </hlm-alert-dialog-header>
        <hlm-alert-dialog-footer>
          <button hlmBtn variant="outline" type="button" hlmAlertDialogCancel [disabled]="removing()">Cancel</button>
          <button hlmBtn variant="destructive-soft" type="button" [loading]="removing()" (click)="remove(ctx.close)">
            Remove member
          </button>
        </hlm-alert-dialog-footer>
      </hlm-alert-dialog-content>
    </hlm-alert-dialog>
  `,
})
export class AlertDialogPendingExample {
  protected readonly removing = signal(false);

  protected remove(close: () => void): void {
    this.removing.set(true);
    // Your request goes here.
    setTimeout(() => {
      this.removing.set(false);
      close();
    }, 1500);
  }
}
