import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPagination } from '@arc-ng/ui';

@Component({
  selector: 'app-pagination-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPagination],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-pagination class="max-w-3xl" [totalItems]="240" [(page)]="page" [(pageSize)]="size" showPageSize />
  `,
})
export class PaginationDemo {
  protected readonly page = signal(3);
  protected readonly size = signal(10);
}
