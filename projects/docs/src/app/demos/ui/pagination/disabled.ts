import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcPagination } from '@arc-ng/ui';

@Component({
  selector: 'app-pagination-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPagination],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-pagination class="max-w-xl" [totalItems]="240" [page]="4" disabled />
  `,
})
export class PaginationDisabledExample {}
