import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPagination, HlmCheckboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-pagination-parts-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPagination, HlmCheckboxImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-3xl gap-6">
      <div class="flex flex-wrap gap-x-6 gap-y-2" role="group" aria-label="Parts to show">
        <label class="flex cursor-pointer items-center gap-2 text-sm pointer-coarse:min-h-11">
          <hlm-checkbox [(checked)]="range" /> <code class="font-mono">showRange</code>
        </label>
        <label class="flex cursor-pointer items-center gap-2 text-sm pointer-coarse:min-h-11">
          <hlm-checkbox [(checked)]="size" /> <code class="font-mono">showPageSize</code>
        </label>
        <label class="flex cursor-pointer items-center gap-2 text-sm pointer-coarse:min-h-11">
          <hlm-checkbox [(checked)]="pages" /> <code class="font-mono">showPages</code>
        </label>
        <label class="flex cursor-pointer items-center gap-2 text-sm pointer-coarse:min-h-11">
          <hlm-checkbox [(checked)]="jump" /> <code class="font-mono">showJump</code>
        </label>
      </div>
      <div class="min-h-36 sm:min-h-20">
        <arc-pagination
          [totalItems]="240"
          [(page)]="page"
          [(pageSize)]="pageSize"
          [showRange]="range()"
          [showPageSize]="size()"
          [showPages]="pages()"
          [showJump]="jump()"
        />
      </div>
    </div>
  `,
})
export class PaginationPartsExample {
  protected readonly page = signal(3);
  protected readonly pageSize = signal(10);
  protected readonly range = signal(true);
  protected readonly size = signal(true);
  protected readonly pages = signal(true);
  protected readonly jump = signal(true);
}
