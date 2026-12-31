import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmBreadcrumbImports } from '@arc-ng/ui';

@Component({
  selector: 'app-breadcrumb-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBreadcrumbImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <nav hlmBreadcrumb>
      <ol hlmBreadcrumbList>
        <li hlmBreadcrumbItem><a hlmBreadcrumbLink href="/" target="_top">Home</a></li>
        <li hlmBreadcrumbSeparator></li>
        <li hlmBreadcrumbItem><a hlmBreadcrumbLink href="/components" target="_top">Components</a></li>
        <li hlmBreadcrumbSeparator></li>
        <li hlmBreadcrumbItem><span hlmBreadcrumbPage>Breadcrumb</span></li>
      </ol>
    </nav>
  `,
})
export class BreadcrumbDemo {}
