import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { SITE_CONFIG } from '../site.config';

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
      <span class="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
        Pro Template
      </span>
      <h1 class="mt-4 text-2xl font-semibold">Live preview unavailable in public build</h1>
      <p class="mt-2 text-sm text-muted-foreground">
        This documentation build was generated without the private Pro preview package. Run with
        <code class="rounded bg-muted px-1.5 py-0.5 text-xs">ARC_NG_PRO_DIR</code> set to preview
        Pro templates locally, or upgrade to unlock full source code.
      </p>
      <div class="mt-6 flex flex-wrap items-center justify-center gap-2">
        <a
          hlmBtn
          size="sm"
          target="_blank"
          rel="noopener"
          [href]="site.checkoutUrls.personal"
          target="_blank"
          rel="noopener noreferrer"
        >
          Personal — &#36;{{ site.pricing.personal }}
        </a>
        <a hlmBtn variant="outline" size="sm" routerLink="/templates">Back to templates</a>
      </div>
    </section>
  `,
})
export class ProPreviewUnavailablePage {
  protected readonly site = SITE_CONFIG;
}
