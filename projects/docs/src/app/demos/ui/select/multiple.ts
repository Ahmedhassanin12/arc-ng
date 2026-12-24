import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmSelectImports } from '@arc-ng/ui';

@Component({
  selector: 'app-select-multiple-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSelectImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-select-multiple [value]="chosen()" (valueChange)="chosen.set($event ?? null)">
      <hlm-select-trigger class="w-56" aria-label="Teams">
        <hlm-select-placeholder>Choose teams</hlm-select-placeholder>
        <hlm-select-values-content *hlmSelectValues="let teams">{{ teams.join(', ') }}</hlm-select-values-content>
      </hlm-select-trigger>
      <hlm-select-content *hlmSelectPortal>
        <hlm-select-group>
          @for (team of teams; track team) {
            <hlm-select-item [value]="team">{{ team }}</hlm-select-item>
          }
        </hlm-select-group>
      </hlm-select-content>
    </hlm-select-multiple>
  `,
})
export class SelectMultipleExample {
  protected readonly teams = ['Design', 'Engineering', 'Finance', 'Support'];
  protected readonly chosen = signal<string[] | null>(['Design', 'Engineering', 'Support']);
}
