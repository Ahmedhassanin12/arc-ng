import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmBreadcrumbImports } from '@arc-ng/ui';

@Component({
  selector: 'app-breadcrumb-long-names-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBreadcrumbImports, RouterLink],
  host: { class: 'flex w-full justify-center' },
  template: `
    <nav hlmBreadcrumb class="w-full max-w-72">
      <ol hlmBreadcrumbList class="flex-nowrap">
        <li hlmBreadcrumbItem class="shrink-0"><a hlmBreadcrumbLink routerLink="/">Files</a></li>
        <li hlmBreadcrumbSeparator></li>
        <li hlmBreadcrumbItem><span hlmBreadcrumbPage>Quarterly report for the board, final version</span></li>
      </ol>
    </nav>
  `,
})
export class BreadcrumbLongNamesExample {}
