import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLoaderCircle } from '@ng-icons/lucide';

@Component({
  selector: 'app-button-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideLoaderCircle })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn type="button" class="relative" [disabled]="saving()" [attr.aria-busy]="saving()" (click)="save()">
      <span [class.invisible]="saving()">Save changes</span>
      @if (saving()) {
        <span class="absolute inset-0 grid place-items-center">
          <ng-icon name="lucideLoaderCircle" class="motion-safe:animate-spin" aria-label="Saving" />
        </span>
      }
    </button>
  `,
})
export class ButtonLoadingExample {
  protected readonly saving = signal(false);

  protected save(): void {
    this.saving.set(true);
    setTimeout(() => this.saving.set(false), 2000);
  }
}
