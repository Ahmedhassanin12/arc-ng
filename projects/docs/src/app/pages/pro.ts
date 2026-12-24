import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { PageHeader } from '../shared/page-header';
import { PlanComparison } from '../shared/plan-comparison';
import { ProApps } from '../shared/pro-apps';
import { ProGroups } from '../shared/pro-groups';
import { ProHighlights } from '../shared/pro-highlights';
import { SITE_COUNTS } from '../site-data';

/** Everything a Pro licence adds. */
@Component({
  selector: 'app-pro-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, PageHeader, PlanComparison, ProApps, ProGroups, ProHighlights, RouterLink],
  template: `
    <app-page-header
      title="Arc-NG Pro"
      [text]="counts.proBlocks + ' more blocks and ' + counts.templates + ' complete apps. Pay once, keep the code.'"
    >
      <a hlmBtn routerLink="/pricing">See prices</a>
    </app-page-header>
    <div class="site-container site-topics">
      <section aria-labelledby="templates">
        <h2 id="templates" class="mb-6 text-title font-semibold">{{ counts.templates }} finished apps</h2>
        <app-pro-apps />
      </section>

      <section aria-labelledby="all">
        <h2 id="all" class="mb-6 text-title font-semibold">{{ counts.proBlocks }} blocks to use anywhere</h2>
        <app-pro-groups />
      </section>

      <section aria-labelledby="try">
        <h2 id="try" class="text-title font-semibold">Try six of them</h2>
        <p class="mt-2 mb-8 max-w-[60ch] text-base/7 text-muted-foreground">
          These are simplified demos. The Pro blocks have more options, listed on each page.
        </p>
        <app-pro-highlights />
      </section>

      <section aria-labelledby="compare">
        <h2 id="compare" class="mb-4 text-title font-semibold">Free and Pro</h2>
        <app-plan-comparison />
      </section>
    </div>
  `,
})
export class ProPage {
  protected readonly counts = SITE_COUNTS;
}
