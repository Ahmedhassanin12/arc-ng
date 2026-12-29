import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports, HlmDialogImports } from '@arc-ng/ui';

@Component({
  selector: 'app-dialog-saving-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDialogImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <!-- While it saves, Escape and a press outside do nothing, and there is no close button. -->
    <hlm-dialog [disableClose]="saving()">
      <button hlmBtn variant="outline" type="button" hlmDialogTrigger>Archive project</button>
      <hlm-dialog-content *hlmDialogPortal="let ctx" [showCloseButton]="false">
        <hlm-dialog-header>
          <h2 hlmDialogTitle>Archive “Winter launch”?</h2>
          <p hlmDialogDescription>It becomes read only. You can bring it back at any time.</p>
        </hlm-dialog-header>
        <hlm-dialog-footer>
          <button hlmBtn variant="outline" type="button" hlmDialogClose [disabled]="saving()">Cancel</button>
          <button hlmBtn type="button" class="min-w-32" [disabled]="saving()" [attr.aria-busy]="saving()" (click)="archive(ctx.close)">
            {{ saving() ? 'Archiving' : 'Archive project' }}
          </button>
        </hlm-dialog-footer>
      </hlm-dialog-content>
    </hlm-dialog>
  `,
})
export class DialogSavingExample {
  protected readonly saving = signal(false);

  protected archive(close: () => void): void {
    this.saving.set(true);
    setTimeout(() => {
      this.saving.set(false);
      close();
    }, 1500);
  }
}
