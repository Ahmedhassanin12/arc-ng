import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcCompare } from '@arc-ng/ui';

@Component({
  selector: 'app-compare-locked-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCompare],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-compare class="w-full max-w-lg" [position]="35" [disabled]="true" beforeLabel="Draft" afterLabel="Published">
      <div before class="grid h-40 place-items-center bg-muted p-6 text-sm text-muted-foreground">Draft layout</div>
      <div after class="grid h-40 place-items-center bg-card p-6 text-sm font-medium text-foreground">Published layout</div>
    </arc-compare>
  `,
})
export class CompareLockedExample {
  protected readonly _unused = signal(false);
}
