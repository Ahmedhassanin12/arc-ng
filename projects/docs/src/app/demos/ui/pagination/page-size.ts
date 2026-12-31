import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPagination } from '@arc-ng/ui';

@Component({
  selector: 'app-pagination-page-size-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPagination],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-pagination class="max-w-3xl" [totalItems]="240" [(page)]="page" [(pageSize)]="size" showPageSize [pageSizes]="[10, 25, 50]" />
  `,
})
export class PaginationPageSizeExample {
  protected readonly page = signal(1);
  protected readonly size = signal(25);
}
