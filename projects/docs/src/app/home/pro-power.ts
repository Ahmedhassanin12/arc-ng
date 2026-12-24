import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { ProApps } from '../shared/pro-apps';
import { ProGroups } from '../shared/pro-groups';
import { SITE_COUNTS } from '../site-data';
import { SITE_CONFIG } from '../site.config';

/** What Pro adds: whole apps first and largest, then the blocks by what they do, then the price. */
@Component({
  selector: 'app-pro-power',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, ProApps, ProGroups, RouterLink],
  host: { class: 'block' },
  template: `
    <app-pro-apps />
    <app-pro-groups class="mt-10" />

    <div class="mt-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-6 rounded-xl border border-border bg-background px-6 py-5 shadow-panel sm:px-8">
      <div class="flex flex-wrap items-center gap-x-8 gap-y-3">
        <p class="flex items-baseline gap-2">
          <span class="text-display font-semibold">&#36;{{ price }}</span>
          <span class="text-muted-foreground">once</span>
        </p>
        <p class="max-w-[44ch] text-sm/6 text-muted-foreground">
          {{ counts.templates }} apps, all {{ counts.blocks }} blocks and later updates, for one developer. Use them in your own and
          in client projects. The {{ counts.components }} components and {{ counts.freeBlocks }} of the blocks are free.
        </p>
      </div>
      <div class="flex flex-wrap gap-3">
        <a hlmBtn size="lg" class="px-4" routerLink="/pro">See everything in Pro</a>
        <a hlmBtn size="lg" variant="outline" class="px-4" routerLink="/pricing">Compare the plans</a>
      </div>
    </div>
  `,
})
export class ProPower {
  protected readonly counts = SITE_COUNTS;
  protected readonly price = SITE_CONFIG.pricing.personal;
}
