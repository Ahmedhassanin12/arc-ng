import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, model } from '@angular/core';
import { Router } from '@angular/router';
import { HlmCommandImports } from '@arc-ng/ui/command';
import { SITE_ITEMS, SITE_TEMPLATES } from '../generated/site/catalog';
import { itemPath } from '../site-data';
import { TierBadge } from '../shared/tier-badge';
import { FOOTER_GROUPS, MAIN_LINKS } from './nav-links';

interface SearchEntry {
  readonly label: string;
  readonly hint: string;
  readonly path: string;
  readonly pro: boolean;
}

const pages = [...MAIN_LINKS, ...FOOTER_GROUPS.flatMap((group) => group.links)].filter(
  (link, i, all) => all.findIndex((other) => other.path === link.path) === i,
);

const SEARCH_GROUPS: readonly { readonly label: string; readonly entries: readonly SearchEntry[] }[] = [
  {
    label: 'Components',
    entries: SITE_ITEMS.filter((item) => item.kind === 'component').map((item) => ({
      label: item.title,
      hint: item.category,
      path: itemPath(item),
      pro: false,
    })),
  },
  {
    label: 'Blocks',
    entries: SITE_ITEMS.filter((item) => item.kind === 'block').map((item) => ({
      label: item.title,
      hint: item.category,
      path: itemPath(item),
      pro: item.tier === 'pro',
    })),
  },
  {
    label: 'Templates',
    entries: SITE_TEMPLATES.map((template) => ({
      label: template.title,
      hint: 'Template',
      path: `/templates/${template.name}`,
      pro: true,
    })),
  },
  { label: 'Pages', entries: pages.map((page) => ({ label: page.label, hint: 'Page', path: page.path, pro: false })) },
];

/** Finds any component, block, template or page. Loaded the first time someone searches. */
@Component({
  selector: 'app-search-palette',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCommandImports, TierBadge],
  template: `
    <hlm-command-dialog
      title="Search the site"
      description="Find a component, block, template or page."
      [state]="open() ? 'open' : 'closed'"
      (stateChange)="open.set($event === 'open')"
    >
      <hlm-command>
        <hlm-command-input placeholder="Search components, blocks and pages" />
        <hlm-command-list class="h-96 max-h-[60dvh]" aria-label="Results">
          @for (group of groups; track group.label) {
            <hlm-command-group>
              <hlm-command-group-label>{{ group.label }}</hlm-command-group-label>
              @for (entry of group.entries; track entry.path) {
                <button
                  hlmCommandItem
                  type="button"
                  [value]="entry.label + ' ' + entry.hint + ' ' + entry.path"
                  (selected)="go(entry.path)"
                >
                  {{ entry.label }}
                  @if (entry.pro) {
                    <app-tier-badge tier="pro" />
                  }
                  @if (entry.hint !== 'Page') {
                    <span class="ms-auto text-muted-foreground">{{ entry.hint }}</span>
                  }
                </button>
              }
            </hlm-command-group>
          }
          <p *hlmCommandEmptyState hlmCommandEmpty>Nothing found. Try a simpler word, such as "table" or "form".</p>
        </hlm-command-list>
      </hlm-command>
    </hlm-command-dialog>
  `,
})
export class SearchPalette {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  /** Whether the palette is open. */
  readonly open = model(false);

  protected readonly groups = SEARCH_GROUPS;

  protected go(path: string): void {
    this.open.set(false);
    if (path.endsWith('.txt')) this.document.defaultView?.location.assign(path);
    else void this.router.navigateByUrl(path);
  }
}
