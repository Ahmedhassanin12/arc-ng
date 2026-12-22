import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteSidebar } from './site-sidebar';

/**
 * Sidebar and page of the library. The sidebar stays in place while pages change,
 * so its filter and scroll position are kept.
 */
@Component({
  selector: 'app-docs-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, SiteSidebar],
  host: { class: 'flex' },
  template: `
    <app-site-sidebar />
    <div class="min-w-0 flex-1">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <router-outlet />
      </div>
    </div>
  `,
})
export class DocsLayout {}
