import { BooleanInput } from '@angular/cdk/coercion';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { BrnDialogState } from '@spartan-ng/brain/dialog';
import { HlmDialogImports } from '@arc-ng/ui/dialog';
import { hlm } from '@arc-ng/ui/utils';
import { ClassValue } from 'cn';

@Component({
  selector: 'hlm-command-dialog',
  exportAs: 'hlmCommandDialog',
  imports: [HlmDialogImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <hlm-dialog [state]="_state()" (stateChanged)="stateChanged($event)" (closed)="closed.emit()">
      <hlm-dialog-content
        *hlmDialogPortal="let ctx"
        [class]="_computedDialogContentClass()"
        [showCloseButton]="showCloseButton()"
      >
        <hlm-dialog-header class="sr-only">
          <h2 hlmDialogTitle>{{ title() }}</h2>
          <p hlmDialogDescription>{{ description() }}</p>
        </hlm-dialog-header>
        <ng-content />
      </hlm-dialog-content>
    </hlm-dialog>
  `,
})
export class HlmCommandDialog {
  /** Accessible name of the dialog. */
  public readonly title = input<string>('Command palette');
  /** Accessible description of the dialog. */
  public readonly description = input<string>('Search for a command to run...');

  /** Open or closed state. */
  public readonly state = input<BrnDialogState>('closed');
  protected readonly _state = linkedSignal(this.state);

  /** Shows a close button in the corner. */
  public readonly showCloseButton = input<boolean, BooleanInput>(false, {
    transform: booleanAttribute,
  });

  /** Extra classes for the dialog panel. */
  public readonly dialogContentClass = input<ClassValue>('');
  protected readonly _computedDialogContentClass = computed(() =>
    hlm('gap-0 p-0 sm:max-w-lg', this.dialogContentClass()),
  );

  /** Emits when the dialog opens or closes. */
  public readonly stateChange = output<BrnDialogState>();

  /** Emits once the dialog has fully closed, after its exit animation has finished. */
  public readonly closed = output<void>();

  protected stateChanged(state: BrnDialogState) {
    this.stateChange.emit(state);
    this._state.set(state);
  }
}
