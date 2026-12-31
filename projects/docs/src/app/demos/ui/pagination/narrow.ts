import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPagination } from '@arc-ng/ui';

@Component({
  selector: 'app-pagination-narrow-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPagination],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-pagination class="max-w-xs" [totalItems]="86" [(page)]="page" />
  `,
})
export class PaginationNarrowExample {
  protected readonly page = signal(2);
}
