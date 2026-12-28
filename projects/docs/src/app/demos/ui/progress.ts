import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports, HlmProgressImports } from '@arc-ng/ui';

@Component({
  selector: 'app-progress-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmProgressImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-sm gap-3 text-sm">
      <p class="flex justify-between gap-4">
        <span class="font-medium">Importing customers</span>
        <span class="text-muted-foreground tabular-nums">{{ done() }} of 480</span>
      </p>
      <hlm-progress aria-label="Importing customers" [value]="done()" [max]="480" [getValueLabel]="label">
        <hlm-progress-indicator />
      </hlm-progress>
      <button hlmBtn variant="outline" size="sm" type="button" class="mt-1 w-fit" (click)="next()">
        {{ done() === 480 ? 'Start again' : 'Import 120 more' }}
      </button>
    </div>
  `,
})
export class ProgressDemo {
  protected readonly done = signal(120);
  protected readonly label = (value: number, max: number) => `${value} of ${max}`;

  protected next(): void {
    this.done.update((done) => (done === 480 ? 0 : done + 120));
  }
}
