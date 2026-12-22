import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmDialogImports, HlmInputImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-dialog-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDialogImports, HlmInputImports, HlmLabelImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-dialog>
      <button hlmBtn variant="outline" type="button" hlmDialogTrigger>Edit profile</button>
      <hlm-dialog-content *hlmDialogPortal="let ctx">
        <hlm-dialog-header>
          <h2 hlmDialogTitle>Edit profile</h2>
          <p hlmDialogDescription>Your team sees this name on comments and invoices.</p>
        </hlm-dialog-header>
        <div class="grid gap-2">
          <label hlmLabel for="dialog-name">Name</label>
          <input hlmInput id="dialog-name" type="text" value="Maya Patel" />
        </div>
        <hlm-dialog-footer>
          <button hlmBtn variant="outline" type="button" hlmDialogClose>Cancel</button>
          <button hlmBtn type="button" (click)="ctx.close()">Save name</button>
        </hlm-dialog-footer>
      </hlm-dialog-content>
    </hlm-dialog>
  `,
})
export class DialogFormExample {}
