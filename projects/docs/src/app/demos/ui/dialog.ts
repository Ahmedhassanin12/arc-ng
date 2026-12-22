import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports, HlmDialogImports, HlmInputImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-dialog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDialogImports, HlmInputImports, HlmLabelImports],
  template: `
    <hlm-dialog>
      <button hlmBtn variant="outline" type="button" hlmDialogTrigger>Rename project</button>
      <hlm-dialog-content *hlmDialogPortal="let ctx">
        <hlm-dialog-header>
          <h2 hlmDialogTitle>Rename project</h2>
          <p hlmDialogDescription>Links to the project keep working.</p>
        </hlm-dialog-header>
        <div class="grid gap-2">
          <label hlmLabel for="project-name">Project name</label>
          <input hlmInput #name id="project-name" type="text" [value]="project()" />
        </div>
        <hlm-dialog-footer>
          <button hlmBtn variant="outline" type="button" hlmDialogClose>Cancel</button>
          <button hlmBtn type="button" (click)="project.set(name.value); ctx.close()">
            Rename project
          </button>
        </hlm-dialog-footer>
      </hlm-dialog-content>
    </hlm-dialog>
  `,
})
export class DialogDemo {
  protected readonly project = signal('Website relaunch');
}
