import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-button-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap items-center gap-3">
      <button hlmBtn type="button" [loading]="saving()" (click)="save()">Save changes</button>
      <button hlmBtn variant="outline" type="button" loading>Loading</button>
    </div>
  `,
})
export class ButtonLoadingExample {
  protected readonly saving = signal(false);

  protected save(): void {
    this.saving.set(true);
    setTimeout(() => this.saving.set(false), 2000);
  }
}
