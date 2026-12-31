import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmBreadcrumbImports } from '@arc-ng/ui';

@Component({
  selector: 'app-breadcrumb-separator-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBreadcrumbImports, RouterLink],
  host: { class: 'flex w-full justify-center' },
  template: `
    <nav hlmBreadcrumb>
      <ol hlmBreadcrumbList>
        <li hlmBreadcrumbItem><a hlmBreadcrumbLink routerLink="/">northstar</a></li>
        <li hlmBreadcrumbSeparator>/</li>
        <li hlmBreadcrumbItem><a hlmBreadcrumbLink routerLink="/components">website</a></li>
        <li hlmBreadcrumbSeparator>/</li>
        <li hlmBreadcrumbItem><span hlmBreadcrumbPage>settings</span></li>
      </ol>
    </nav>
  `,
})
export class BreadcrumbSeparatorExample {}
