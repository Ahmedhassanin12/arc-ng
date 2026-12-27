import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';

/**
 * Shown on template routes when the docs app is built in public-only mode
 * (without `ARC_NG_PRO_DIR` pointing at the private `arc-ng-pro` repo).
 */
@Component({
  selector: 'app-pro-preview-unavailable',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, HlmButtonImports],
  template: `
    <section class="mx-auto max-w-xl rounded-lg shadow-panel border border-border bg-card p-8 text-center text-card-foreground">
      <h1 class="text-title font-semibold">This preview is not in this build</h1>
      <p class="mt-2 text-sm text-muted-foreground">
        Live previews of the Pro templates need the private Pro repository. This copy of the website was built without it.
      </p>
      <div class="mt-6 flex flex-wrap items-center justify-center gap-2">
        <a hlmBtn size="sm" routerLink="/pro">Learn about Pro</a>
        <a hlmBtn variant="outline" size="sm" routerLink="/templates">Back to templates</a>
      </div>
    </section>
  `,
})
export class ProPreviewUnavailablePage {}
