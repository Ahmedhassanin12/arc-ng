import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcCompare } from '@arc-ng/ui';

@Component({
  selector: 'app-compare-custom-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCompare],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-compare class="w-full max-w-lg" [(position)]="split" beforeLabel="Light" afterLabel="Dark" label="Compare light and dark UI surfaces">
      <div before class="light grid h-48 place-items-center bg-background p-6 text-foreground">
        <div class="w-full max-w-xs rounded-lg border border-border bg-card p-4 shadow-panel">
          <p class="text-sm font-semibold">Workspace settings</p>
          <p class="mt-1 text-xs text-muted-foreground">Crisp daylight surface contrast.</p>
        </div>
      </div>
      <div after class="dark grid h-48 place-items-center bg-background p-6 text-foreground">
        <div class="w-full max-w-xs rounded-lg border border-border bg-card p-4 shadow-panel">
          <p class="text-sm font-semibold">Workspace settings</p>
          <p class="mt-1 text-xs text-muted-foreground">Elevated dark surface tokens.</p>
        </div>
      </div>
    </arc-compare>
  `,
})
export class CompareCustomExample {
  protected readonly split = signal(50);
}
