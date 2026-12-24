import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { HlmInputGroupImports, HlmLabelImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideLoaderCircle } from '@ng-icons/lucide';

@Component({
  selector: 'app-input-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputGroupImports, HlmLabelImports, NgIcon],
  providers: [provideIcons({ lucideCircleCheck, lucideLoaderCircle })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-2">
      <label hlmLabel for="input-loading">Workspace address</label>
      <hlm-input-group>
        <input hlmInputGroupInput id="input-loading" type="text" aria-describedby="input-loading-text" [value]="address()" (input)="check($event)" />
        <hlm-input-group-addon align="inline-end">
          <ng-icon [name]="checking() ? 'lucideLoaderCircle' : 'lucideCircleCheck'" [class]="checking() ? 'motion-safe:animate-spin' : 'icon-success'" aria-hidden="true" />
        </hlm-input-group-addon>
      </hlm-input-group>
      <p id="input-loading-text" class="text-sm text-muted-foreground" role="status">{{ status() }}</p>
    </div>
  `,
})
export class InputLoadingExample {
  private timer: ReturnType<typeof setTimeout> | undefined;
  protected readonly address = signal('northstar');
  protected readonly checking = signal(false);
  protected readonly status = computed(() => (this.checking() ? 'Checking' : `${this.address() || 'This address'} is free`));

  protected check(event: Event): void {
    this.address.set((event.target as HTMLInputElement).value);
    this.checking.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.checking.set(false), 900);
  }
}
