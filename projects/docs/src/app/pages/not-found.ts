import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, RouterLink],
  template: `
    <section class="site-container py-24">
      <h1 class="text-figure font-semibold">This page does not exist</h1>
      <p class="mt-2 max-w-prose text-base/7 text-muted-foreground">
        It may have moved. Search with Ctrl+K, or start from the full list.
      </p>
      <div class="mt-6 flex flex-wrap gap-3">
        <a hlmBtn routerLink="/components">Browse components</a>
        <a hlmBtn variant="outline" routerLink="/blocks">Browse blocks</a>
      </div>
    </section>
  `,
})
export class NotFound {}
