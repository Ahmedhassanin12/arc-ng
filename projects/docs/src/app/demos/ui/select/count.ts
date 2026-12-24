import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmBadgeImports, HlmSelectImports } from '@arc-ng/ui';

@Component({
  selector: 'app-select-count-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadgeImports, HlmSelectImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-select-multiple [value]="chosen()" (valueChange)="chosen.set($event ?? null)">
      <hlm-select-trigger class="w-64" aria-label="Teams">
        <hlm-select-placeholder>Choose teams</hlm-select-placeholder>
        <hlm-select-values-content *hlmSelectValues="let teams">
          @for (team of teams.slice(0, 2); track team) {
            <span hlmBadge variant="secondary">{{ team }}</span>
          }
          @if (teams.length > 2) {
            <span class="text-muted-foreground">+{{ teams.length - 2 }}</span>
          }
        </hlm-select-values-content>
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
export class SelectCountExample {
  protected readonly teams = ['Design', 'Engineering', 'Finance', 'Support'];
  protected readonly chosen = signal<string[] | null>(['Design', 'Engineering', 'Finance']);
}
