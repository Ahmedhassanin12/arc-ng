import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPagination } from '@arc-ng/ui';

@Component({
  selector: 'app-pagination-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPagination],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-pagination class="max-w-xl" [totalItems]="240" [(page)]="page" />
  `,
})
export class PaginationDefaultExample {
  protected readonly page = signal(10);
}
