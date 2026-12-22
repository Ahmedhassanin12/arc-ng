import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { HlmButtonImports, HlmTabsImports } from '@arc-ng/ui';
import { ApiTable } from '../shared/api-table';
import { CodeBlock } from '../shared/code-block';
import { InstallCommand } from '../shared/install-command';
import { PreviewFrame } from '../shared/preview-frame';
import { TierBadge } from '../shared/tier-badge';
import { SiteSidebar } from '../shell/site-sidebar';
import type { ItemDetail, ItemKind } from '../site-content';
import { findItem, itemPath } from '../site-data';
import { NotFound } from './not-found';

/** Page of one component or block. */
@Component({
  selector: 'app-item-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ApiTable,
    CodeBlock,
    HlmButtonImports,
    HlmTabsImports,
    InstallCommand,
    NotFound,
    PreviewFrame,
    RouterLink,
    SiteSidebar,
    TierBadge,
  ],
  template: `
    @let item = this.item();
    @let detail = this.detail();
    @if (item && detail && item.kind === kind()) {
      <div class="site-container flex gap-10">
        <app-site-sidebar />
        <article class="grid min-w-0 flex-1 gap-12 py-8 lg:py-12">
          <header>
            <div class="flex items-center gap-3">
              <h1 class="text-figure font-semibold">{{ item.title }}</h1>
              <app-tier-badge [tier]="item.tier" />
            </div>
            <p class="mt-2 max-w-[68ch] text-base/7 text-muted-foreground">{{ detail.description }}</p>
            <div class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <app-install-command [command]="command()" />
              <a [href]="markdownPath()" class="site-link text-sm">View as Markdown</a>
            </div>
          </header>

          <hlm-tabs tab="preview" class="block min-w-0">
            <hlm-tabs-list aria-label="Preview or code">
              <button hlmTabsTrigger="preview" type="button">Preview</button>
              <button hlmTabsTrigger="code" type="button">Code</button>
            </hlm-tabs-list>
            <div hlmTabsContent="preview" class="mt-4">
              <app-preview-frame [name]="item.name" [title]="item.title" />
              @if (item.tier === 'pro') {
                <p class="mt-3 text-sm text-muted-foreground">
                  This is a simplified demo. The Pro block has all the inputs and outputs listed below.
                </p>
              }
            </div>
            <div hlmTabsContent="code" class="mt-4 min-h-104">
              @if (file(); as open) {
                @if (detail.files.length > 1) {
                  <label class="mb-3 flex flex-wrap items-center gap-2 text-sm">
                    File
                    <select
                      class="h-9 max-w-full rounded-md border border-input bg-card px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      (change)="openFile($event)"
                    >
                      @for (option of detail.files; track option.path; let i = $index) {
                        <option [value]="i" [selected]="option === open">{{ option.path }}</option>
                      }
                    </select>
                    <span class="text-muted-foreground">{{ detail.files.length }} files</span>
                  </label>
                }
                <app-code-block [code]="open.content" language="ts" [label]="open.path" [limitHeight]="true" />
              } @else {
                <div class="grid min-h-104 place-content-center justify-items-start gap-4 rounded-lg border bg-card p-6 sm:justify-items-center sm:text-center">
                  <h2 class="text-xl font-semibold">The code comes with Pro</h2>
                  <p class="max-w-md text-sm/6 text-muted-foreground">
                    With a licence, the command above copies the full source into your app. You can read and change all of it.
                  </p>
                  <a hlmBtn routerLink="/pricing">Get Pro</a>
                </div>
              }
            </div>
          </hlm-tabs>

          @if (detail.usage) {
            <section class="min-w-0" aria-labelledby="usage">
              <h2 id="usage" class="text-xl font-semibold">Usage</h2>
              @if (item.kind === 'component') {
                <p class="mt-2 mb-4 max-w-[68ch] text-sm/6 text-muted-foreground">
                  The code of the preview above. After you add it to your app, import from
                  <code class="text-foreground">src/app/ui</code> instead of <code class="text-foreground">&#64;arc-ng/ui</code>.
                </p>
              } @else {
                <p class="mt-2 mb-4 max-w-[68ch] text-sm/6 text-muted-foreground">
                  The block gets all its data from you and tells you what people do.
                </p>
              }
              <app-code-block [code]="detail.usage" [language]="detail.usageLanguage" />
            </section>
          }

          <section class="min-w-0" aria-labelledby="api">
            <h2 id="api" class="mb-4 text-xl font-semibold">Inputs and outputs</h2>
            <app-api-table [parts]="detail.api" />
          </section>

          @if (detail.keyboard.length) {
            <section aria-labelledby="keyboard">
              <h2 id="keyboard" class="mb-4 text-xl font-semibold">Keyboard</h2>
              <table class="w-full max-w-3xl text-sm">
                <thead class="text-muted-foreground">
                  <tr class="border-b">
                    <th scope="col" class="py-2 pe-4 text-start font-medium">Key</th>
                    <th scope="col" class="py-2 text-start font-medium">What it does</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of detail.keyboard; track row[0]) {
                    <tr class="border-b align-top">
                      <th scope="row" class="w-2/5 py-3 pe-4 text-start font-medium">{{ row[0] }}</th>
                      <td class="py-3">{{ row[1] }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </section>
          }

          <section aria-labelledby="accessibility">
            <h2 id="accessibility" class="mb-4 text-xl font-semibold">Accessibility</h2>
            <ul class="max-w-[68ch] list-disc space-y-2 ps-5 text-base/7">
              @for (note of detail.accessibility; track note) {
                <li>{{ note }}</li>
              }
            </ul>
          </section>

          @if (detail.dependencies.ui.length || detail.dependencies.npm.length) {
            <section aria-labelledby="installs">
              <h2 id="installs" class="mb-4 text-xl font-semibold">Also installs</h2>
              <dl class="grid max-w-3xl gap-3 text-sm/6 sm:grid-cols-[10rem_1fr]">
                @if (dependencies().length) {
                  <dt class="text-muted-foreground">Components</dt>
                  <dd class="flex flex-wrap gap-x-4 gap-y-1">
                    @for (dependency of dependencies(); track dependency.name) {
                      <a [routerLink]="path(dependency)" class="site-link">{{ dependency.title }}</a>
                    }
                  </dd>
                }
                @if (detail.dependencies.npm.length) {
                  <dt class="text-muted-foreground">npm packages</dt>
                  <dd class="flex flex-wrap gap-x-4 gap-y-1">
                    @for (name of detail.dependencies.npm; track name) {
                      <code>{{ name }}</code>
                    }
                  </dd>
                }
              </dl>
            </section>
          }

          <section aria-labelledby="related">
            <h2 id="related" class="mb-2 text-xl font-semibold">Related</h2>
            <ul class="max-w-3xl divide-y">
              @for (other of related(); track other.name) {
                <li class="grid gap-x-6 py-3 text-sm/6 sm:grid-cols-[10rem_1fr]">
                  <span><a [routerLink]="path(other)" class="site-link font-medium">{{ other.title }}</a></span>
                  <span class="text-muted-foreground">{{ other.summary }}</span>
                </li>
              }
            </ul>
          </section>
        </article>
      </div>
    } @else {
      <app-not-found />
    }
  `,
})
export class ItemPage {
  /** Registry name from the address. */
  readonly slug = input.required<string>();
  /** Whether this address is for components or blocks. */
  readonly kind = input.required<ItemKind>();
  /** Reference content, loaded by the route. */
  readonly detail = input<ItemDetail | null>(null);

  protected readonly item = computed(() => findItem(this.slug()));
  protected readonly command = computed(() => `npx arc-ng add ${this.slug()}`);
  protected readonly markdownPath = computed(() => `/${this.kind()}s/${this.slug()}.md`);
  protected readonly file = linkedSignal(() => {
    const files = this.detail()?.files ?? [];
    // The index only re-exports the others, so start with the main component.
    return files.find((file) => file.path.endsWith(`hlm-${this.slug()}.ts`)) ?? files.at(-1);
  });
  protected readonly related = computed(() => this.resolve(this.detail()?.related));
  protected readonly dependencies = computed(() => this.resolve(this.detail()?.dependencies.ui));
  protected readonly path = itemPath;

  constructor() {
    const meta = inject(Meta);
    effect(() => {
      const detail = this.detail();
      if (detail) meta.updateTag({ name: 'description', content: detail.description });
    });
  }

  protected openFile(event: Event): void {
    this.file.set(this.detail()?.files[Number((event.target as HTMLSelectElement).value)]);
  }

  private resolve(names: readonly string[] = []) {
    return names.map(findItem).filter((item) => item !== undefined);
  }
}
