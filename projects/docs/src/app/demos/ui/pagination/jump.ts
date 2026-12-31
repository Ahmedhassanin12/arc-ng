import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPagination } from '@arc-ng/ui';

@Component({
  selector: 'app-pagination-jump-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPagination],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-pagination class="max-w-2xl" [totalItems]="2400" [showRange]="false" showJump [(page)]="page" />
  `,
})
export class PaginationJumpExample {
  protected readonly page = signal(12);
}
