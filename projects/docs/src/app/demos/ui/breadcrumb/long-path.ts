import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmBreadcrumbImports, HlmDropdownMenuImports } from '@arc-ng/ui';

@Component({
  selector: 'app-breadcrumb-long-path-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBreadcrumbImports, HlmDropdownMenuImports, RouterLink],
  host: { class: 'flex w-full justify-center' },
  template: `
    <nav hlmBreadcrumb>
      <ol hlmBreadcrumbList>
        <li hlmBreadcrumbItem><a hlmBreadcrumbLink routerLink="/">Home</a></li>
        <li hlmBreadcrumbSeparator></li>
        <li hlmBreadcrumbItem><button hlmBreadcrumbEllipsis [hlmDropdownMenuTrigger]="hidden"></button></li>
        <li hlmBreadcrumbSeparator></li>
        <li hlmBreadcrumbItem><a hlmBreadcrumbLink routerLink="/components/table">Invoices</a></li>
        <li hlmBreadcrumbSeparator></li>
        <li hlmBreadcrumbItem><span hlmBreadcrumbPage>INV-2041</span></li>
      </ol>
    </nav>
    <ng-template #hidden>
      <hlm-dropdown-menu class="w-44">
        <hlm-dropdown-menu-group>
          <a hlmDropdownMenuItem routerLink="/components">Customers</a>
          <a hlmDropdownMenuItem routerLink="/blocks">Northstar Studio</a>
        </hlm-dropdown-menu-group>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class BreadcrumbLongPathExample {}
